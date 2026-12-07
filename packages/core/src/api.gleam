import gleam/float
import gleam/list
import gleam/result

pub type CoreError {
  NonFiniteInput
  OutOfRangeParameter
  UndefinedPower
}

pub const alpha_1992: Float = 0.88

pub const beta_1992: Float = 0.88

pub const lambda_1992: Float = 2.25

@external(javascript, "./ffi.mjs", "is_finite")
fn is_finite(x: Float) -> Bool

fn safe_power(base: Float, exponent: Float) -> Result(Float, CoreError) {
  float.power(base, of: exponent)
  |> result.map_error(fn(_) { UndefinedPower })
}

fn all_finite(a: Float, b: Float, c: Float, d: Float) -> Bool {
  is_finite(a) && is_finite(b) && is_finite(c) && is_finite(d)
}

fn check_inputs(
  x: Float,
  alpha: Float,
  beta: Float,
  lambda: Float,
) -> Result(Nil, CoreError) {
  case all_finite(x, alpha, beta, lambda) {
    False -> Error(NonFiniteInput)
    True ->
      case lambda <. 0.0 {
        True -> Error(OutOfRangeParameter)
        False -> Ok(Nil)
      }
  }
}

fn finish(v: Float) -> Result(Float, CoreError) {
  case is_finite(v) {
    True -> Ok(v)
    False -> Error(UndefinedPower)
  }
}

fn check_weight_inputs(p: Float, gamma: Float) -> Result(Nil, CoreError) {
  case is_finite(p) && is_finite(gamma) {
    False -> Error(NonFiniteInput)
    True ->
      case p <. 0.0 || p >. 1.0 {
        True -> Error(OutOfRangeParameter)
        False -> Ok(Nil)
      }
  }
}

pub const gamma_1992: Float = 0.61

pub const delta_1992: Float = 0.69

pub fn weight(p: Float, gamma: Float) -> Result(Float, CoreError) {
  use _ <- result.try(check_weight_inputs(p, gamma))
  use numerator <- result.try(safe_power(p, gamma))
  use rest <- result.try(safe_power(1.0 -. p, gamma))
  use inv_gamma <- result.try(
    float.divide(1.0, by: gamma)
    |> result.map_error(fn(_) { UndefinedPower }),
  )
  use scaled <- result.try(safe_power(numerator +. rest, inv_gamma))
  use ratio <- result.try(
    float.divide(numerator, by: scaled)
    |> result.map_error(fn(_) { UndefinedPower }),
  )
  finish(ratio)
}

pub fn weight_gain(p: Float) -> Result(Float, CoreError) {
  weight(p, gamma_1992)
}

pub fn weight_loss(p: Float) -> Result(Float, CoreError) {
  weight(p, delta_1992)
}

fn check_outcome(outcome: #(Float, Float)) -> Result(Nil, CoreError) {
  let #(x, p) = outcome
  case is_finite(x) && is_finite(p) {
    False -> Error(NonFiniteInput)
    True ->
      case p <. 0.0 || p >. 1.0 {
        True -> Error(OutOfRangeParameter)
        False -> Ok(Nil)
      }
  }
}

fn check_prospect(outcomes: List(#(Float, Float))) -> Result(Nil, CoreError) {
  use _ <- result.try(
    list.fold(outcomes, Ok(Nil), fn(acc, outcome) {
      use _ <- result.try(acc)
      check_outcome(outcome)
    }),
  )
  let total = list.fold(outcomes, 0.0, fn(sum, outcome) { sum +. outcome.1 })
  case float.loosely_equals(total, with: 1.0, tolerating: 0.000000001) {
    True -> Ok(Nil)
    False -> Error(OutOfRangeParameter)
  }
}

fn accumulate_side(
  ranked: List(#(Float, Float)),
  weigh: fn(Float) -> Result(Float, CoreError),
  alpha: Float,
  beta: Float,
  lambda: Float,
) -> Result(Float, CoreError) {
  use #(_, total) <- result.try(
    list.fold(ranked, Ok(#(0.0, 0.0)), fn(acc, outcome) {
      use #(cum, total) <- result.try(acc)
      let #(x, p) = outcome
      let next = cum +. p
      use w_next <- result.try(weigh(next))
      use w_prev <- result.try(weigh(cum))
      use v <- result.try(value(x, alpha, beta, lambda))
      Ok(#(next, total +. { w_next -. w_prev } *. v))
    }),
  )
  Ok(total)
}

pub fn prospect_value(
  outcomes: List(#(Float, Float)),
  alpha: Float,
  beta: Float,
  lambda: Float,
) -> Result(Float, CoreError) {
  use _ <- result.try(check_prospect(outcomes))
  let #(gains, losses) = list.partition(outcomes, fn(o) { o.0 >=. 0.0 })
  let ranked_gains = list.sort(gains, by: fn(a, b) { float.compare(b.0, a.0) })
  let ranked_losses =
    list.sort(losses, by: fn(a, b) { float.compare(a.0, b.0) })
  use gain_value <- result.try(accumulate_side(
    ranked_gains,
    weight_gain,
    alpha,
    beta,
    lambda,
  ))
  use loss_value <- result.try(accumulate_side(
    ranked_losses,
    weight_loss,
    alpha,
    beta,
    lambda,
  ))
  finish(gain_value +. loss_value)
}

pub fn certainty_equivalent(
  v: Float,
  alpha: Float,
  beta: Float,
  lambda: Float,
) -> Result(Float, CoreError) {
  use _ <- result.try(check_inputs(v, alpha, beta, lambda))
  case v >=. 0.0 {
    True -> {
      use inv <- result.try(
        float.divide(1.0, by: alpha)
        |> result.map_error(fn(_) { UndefinedPower }),
      )
      use root <- result.try(safe_power(v, inv))
      finish(root)
    }
    False -> {
      use scaled <- result.try(
        float.divide(float.negate(v), by: lambda)
        |> result.map_error(fn(_) { UndefinedPower }),
      )
      use inv <- result.try(
        float.divide(1.0, by: beta)
        |> result.map_error(fn(_) { UndefinedPower }),
      )
      use root <- result.try(safe_power(scaled, inv))
      finish(0.0 -. root)
    }
  }
}

pub fn value(
  x: Float,
  alpha: Float,
  beta: Float,
  lambda: Float,
) -> Result(Float, CoreError) {
  use _ <- result.try(check_inputs(x, alpha, beta, lambda))
  use magnitude <- result.try(case x >=. 0.0 {
    True -> safe_power(x, alpha)
    False -> {
      use p <- result.try(safe_power(float.negate(x), beta))
      Ok(0.0 -. lambda *. p)
    }
  })
  finish(magnitude)
}

pub fn double(x: Float) -> Float {
  x *. 2.0
}
