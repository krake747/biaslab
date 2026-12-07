import api
import gleam/dict
import gleam/float
import gleam/int
import gleam/list
import gleam/option
import gleam/result
import items

pub const alpha: Float = 0.88

pub const beta: Float = 0.88

pub const lambda_mu: Float = 2.0

pub const lambda_sd: Float = 1.0

pub const gamma_mu: Float = 0.65

pub const gamma_sd: Float = 0.4

pub type Answer {
  LadderAnswer(gain: Float, choice: items.Choice)
  ItemAnswer(id: String, choice: items.Choice)
}

pub type Estimate {
  Estimate(median: Float, low: Float, high: Float)
}

pub type Fit {
  Fit(lambda: Estimate, gamma: Estimate, tau: Estimate)
}

type PreparedKind {
  Ladder(gain: Float)
  Gains(amount: Float, chance: Float, sure: Float)
  Losses(amount: Float, chance: Float, sure: Float)
}

type Prepared {
  Prepared(kind: PreparedKind, choice: items.Choice)
}

type CachedKind {
  LadderCached(v_gain: Float, v_loss: Float)
  GainsCached(v_amount: Float, chance: Float, v_sure: Float)
  LossesCached(v_loss: Float, chance: Float, v_sure: Float)
}

type Cached {
  Cached(kind: CachedKind, choice: items.Choice)
}

type Weights {
  Weights(w05: Float, w20: Float, w50: Float, w95: Float)
}

type Scaled {
  Scaled(delta: Float, choice: items.Choice)
}

fn v(x: Float, lambda: Float) -> Float {
  case api.value(x, alpha, beta, lambda) {
    Ok(value) -> value
    Error(_) -> 0.0
  }
}

fn weight(p: Float, gamma: Float) -> Float {
  case api.weight(p, gamma) {
    Ok(value) -> value
    Error(_) -> 0.0
  }
}

fn divide(numerator: Float, denominator: Float) -> Float {
  float.divide(numerator, by: denominator)
  |> result.unwrap(or: 0.0)
}

fn natural_log(x: Float) -> Float {
  float.logarithm(x)
  |> result.unwrap(or: 0.0)
}

fn logistic(z: Float) -> Float {
  divide(1.0, 1.0 +. float.exponential(0.0 -. z))
}

fn clamped(p: Float) -> Float {
  case p <. 0.000000000001 {
    True -> 0.000000000001
    False ->
      case p >. 0.999999999999 {
        True -> 0.999999999999
        False -> p
      }
  }
}

fn prepare(answer: Answer) -> Result(Prepared, api.CoreError) {
  case answer {
    LadderAnswer(gain, choice) -> Ok(Prepared(Ladder(gain), choice))
    ItemAnswer(id, choice) ->
      case items.item_by_id(id) {
        Ok(item) ->
          case item.domain {
            items.Gains ->
              Ok(Prepared(Gains(item.amount, item.chance, item.sure), choice))
            items.Losses ->
              Ok(Prepared(Losses(item.amount, item.chance, item.sure), choice))
          }
        Error(_) -> Error(api.OutOfRangeParameter)
      }
  }
}

fn cache(prepared: Prepared, lambda: Float) -> Cached {
  case prepared.kind {
    Ladder(gain) ->
      Cached(
        LadderCached(v(gain, lambda), v(0.0 -. 100.0, lambda)),
        prepared.choice,
      )
    Gains(amount, chance, sure) ->
      Cached(
        GainsCached(v(amount, lambda), chance, v(sure, lambda)),
        prepared.choice,
      )
    Losses(amount, chance, sure) ->
      Cached(
        LossesCached(v(0.0 -. amount, lambda), chance, v(0.0 -. sure, lambda)),
        prepared.choice,
      )
  }
}

fn cached_weight(p: Float, weights: Weights) -> Float {
  case p {
    _ if p == 0.05 -> weights.w05
    _ if p == 0.2 -> weights.w20
    _ if p == 0.5 -> weights.w50
    _ if p == 0.95 -> weights.w95
    _ -> 0.5
  }
}

fn scale(cached: Cached, weights: Weights) -> Scaled {
  let #(gamble, sure, range) = case cached.kind {
    LadderCached(v_gain, v_loss) -> #(
      weights.w50 *. v_gain +. weights.w50 *. v_loss,
      0.0,
      v_gain -. v_loss,
    )
    GainsCached(v_amount, chance, v_sure) -> #(
      cached_weight(chance, weights) *. v_amount,
      v_sure,
      v_amount,
    )
    LossesCached(v_loss, chance, v_sure) -> #(
      cached_weight(chance, weights) *. v_loss,
      v_sure,
      0.0 -. v_loss,
    )
  }
  Scaled(delta: divide(gamble -. sure, range), choice: cached.choice)
}

pub fn probability_from_values(
  gamble: Float,
  sure: Float,
  range: Float,
  tau: Float,
) -> Float {
  clamped(logistic(divide(gamble -. sure, tau *. range)))
}

pub fn probability_of_gamble(
  answer: Answer,
  lambda: Float,
  gamma: Float,
  tau: Float,
) -> Result(Float, api.CoreError) {
  use prepared <- result.try(prepare(answer))
  let cached = cache(prepared, lambda)
  let weights =
    Weights(
      w05: weight(0.05, gamma),
      w20: weight(0.2, gamma),
      w50: weight(0.5, gamma),
      w95: weight(0.95, gamma),
    )
  let scaled = scale(cached, weights)

  Ok(clamped(logistic(divide(scaled.delta, tau))))
}

fn scaled_log_likelihood(scaled: Scaled, tau: Float) -> Float {
  let p_gamble = clamped(logistic(divide(scaled.delta, tau)))
  let chosen = case scaled.choice {
    items.Gamble -> p_gamble
    items.Sure -> 1.0 -. p_gamble
  }

  natural_log(chosen)
}

fn indices(size: Int) -> List(Int) {
  collect(size - 1, [])
}

fn collect(index: Int, acc: List(Int)) -> List(Int) {
  case index < 0 {
    True -> acc
    False -> collect(index - 1, [index, ..acc])
  }
}

fn grid(size: Int, from: Float, to: Float) -> List(Float) {
  case size {
    1 -> [from]
    _ ->
      indices(size)
      |> list.map(fn(index) {
        from
        +. { to -. from }
        *. divide(int.to_float(index), int.to_float(size - 1))
      })
  }
}

fn lambda_grid() -> List(Float) {
  let lo = natural_log(0.8)
  let hi = natural_log(6.0)

  indices(40)
  |> list.map(fn(index) {
    float.exponential(lo +. { hi -. lo } *. divide(int.to_float(index), 39.0))
  })
}

fn gamma_grid() -> List(Float) {
  grid(36, 0.3, 1.0)
}

fn tau_grid() -> List(Float) {
  grid(5, 0.02, 0.4)
}

fn log_prior_lambda(lambda: Float, sd: Float) -> Float {
  let log_value = natural_log(lambda)
  let deviation = log_value -. natural_log(lambda_mu)
  0.0 -. log_value -. divide(deviation *. deviation, 2.0 *. sd *. sd)
}

fn log_prior_gamma(gamma: Float, sd: Float) -> Float {
  let deviation = gamma -. gamma_mu
  0.0 -. divide(deviation *. deviation, 2.0 *. sd *. sd)
}

fn max_float(values: List(Float)) -> Float {
  list.fold(values, 0.0 -. 1_000_000.0, float.max)
}

fn quantile(points: List(#(Float, Float)), total: Float, q: Float) -> Float {
  case points {
    [] -> 0.0
    [#(value, _), ..] ->
      case find_quantile(points, total, q, 0.0) {
        Ok(found) -> found
        Error(_) -> value
      }
  }
}

fn find_quantile(
  points: List(#(Float, Float)),
  total: Float,
  q: Float,
  cumulative: Float,
) -> Result(Float, Nil) {
  case points {
    [] -> Error(Nil)
    [#(value, item_weight), ..rest] -> {
      let next = cumulative +. item_weight
      case divide(next, total) >=. q && total >. 0.0 {
        True -> Ok(value)
        False -> find_quantile(rest, total, q, next)
      }
    }
  }
}

fn summarise(points: List(#(Float, Float))) -> Estimate {
  let total = list.fold(points, 0.0, fn(sum, entry) { sum +. entry.1 })

  Estimate(
    median: quantile(points, total, 0.5),
    low: quantile(points, total, 0.1),
    high: quantile(points, total, 0.9),
  )
}

pub fn fit(answers: List(Answer)) -> Result(Fit, api.CoreError) {
  fit_with(answers, lambda_sd, gamma_sd)
}

pub fn fit_with(
  answers: List(Answer),
  lambda_prior_sd: Float,
  gamma_prior_sd: Float,
) -> Result(Fit, api.CoreError) {
  case answers {
    [] -> Error(api.OutOfRangeParameter)
    _ -> {
      use prepared <- result.try(list.try_map(answers, prepare))
      let lambdas = lambda_grid()
      let gammas = gamma_grid()
      let taus = tau_grid()

      let cells =
        list.index_map(lambdas, fn(lambda, lambda_index) {
          let cached = list.map(prepared, fn(answer) { cache(answer, lambda) })
          let prior_lambda = log_prior_lambda(lambda, lambda_prior_sd)

          list.index_map(gammas, fn(gamma, gamma_index) {
            let weights =
              Weights(
                w05: weight(0.05, gamma),
                w20: weight(0.2, gamma),
                w50: weight(0.5, gamma),
                w95: weight(0.95, gamma),
              )
            let prior_gamma = log_prior_gamma(gamma, gamma_prior_sd)
            let scaled = list.map(cached, fn(entry) { scale(entry, weights) })

            list.index_map(taus, fn(tau, tau_index) {
              let log_likelihood =
                list.fold(scaled, 0.0, fn(sum, entry) {
                  sum +. scaled_log_likelihood(entry, tau)
                })
              #(
                lambda_index,
                gamma_index,
                tau_index,
                prior_lambda +. prior_gamma +. log_likelihood,
              )
            })
          })
        })
        |> list.flatten
        |> list.flatten

      let largest = max_float(list.map(cells, fn(cell) { cell.3 }))

      let #(lambda_weights, gamma_weights, tau_weights) =
        list.fold(cells, #(dict.new(), dict.new(), dict.new()), fn(acc, cell) {
          let weight_value = float.exponential(cell.3 -. largest)
          #(
            dict.upsert(acc.0, cell.0, fn(current) {
              option.unwrap(current, 0.0) +. weight_value
            }),
            dict.upsert(acc.1, cell.1, fn(current) {
              option.unwrap(current, 0.0) +. weight_value
            }),
            dict.upsert(acc.2, cell.2, fn(current) {
              option.unwrap(current, 0.0) +. weight_value
            }),
          )
        })

      Ok(Fit(
        lambda: summarise(
          list.index_map(lambdas, fn(lambda, index) {
            #(lambda, dict.get(lambda_weights, index) |> result.unwrap(or: 0.0))
          }),
        ),
        gamma: summarise(
          list.index_map(gammas, fn(gamma, index) {
            #(gamma, dict.get(gamma_weights, index) |> result.unwrap(or: 0.0))
          }),
        ),
        tau: summarise(
          list.index_map(taus, fn(tau, index) {
            #(tau, dict.get(tau_weights, index) |> result.unwrap(or: 0.0))
          }),
        ),
      ))
    }
  }
}
