import api
import fitter
import gleam/float
import gleam/int
import gleam/list
import gleam/result
import items
import prng/random

pub type Case {
  Case(lambda: Float, gamma: Float, noise: Float)
}

pub type Simulated {
  Simulated(answers: List(fitter.Answer))
}

pub type CaseResult {
  CaseResult(
    lambda_true: Float,
    lambda_coverage: Int,
    lambda_median: Float,
    gamma_true: Float,
    gamma_coverage: Int,
    gamma_median: Float,
    runs: Int,
  )
}

pub type MismatchResult {
  MismatchResult(
    true_alpha: Float,
    assumed_alpha: Float,
    lambda_true: Float,
    lambda_coverage: Int,
    lambda_median: Float,
    gamma_median: Float,
    runs: Int,
  )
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

fn draw(seed: random.Seed) -> #(Float, random.Seed) {
  random.step(random.float(0.0, 1.0), seed)
}

fn choose(p_gamble: Float, seed: random.Seed) -> #(items.Choice, random.Seed) {
  let #(u, next) = draw(seed)

  case u <. p_gamble {
    True -> #(items.Gamble, next)
    False -> #(items.Sure, next)
  }
}

pub fn cases() -> List(Case) {
  [
    Case(lambda: 1.5, gamma: 0.5, noise: 0.1),
    Case(lambda: 2.25, gamma: 0.65, noise: 0.15),
    Case(lambda: 3.5, gamma: 0.85, noise: 0.2),
  ]
}

fn ladder_answers(
  lambda: Float,
  gamma: Float,
  noise: Float,
  seed: random.Seed,
  bracket: items.Bracket,
  count: Int,
  acc: List(fitter.Answer),
) -> #(List(fitter.Answer), random.Seed) {
  case count {
    0 -> #(list.reverse(acc), seed)
    _ -> {
      let gain = items.ladder_gain(bracket)
      let answer = fitter.LadderAnswer(gain, items.Gamble)
      let p = case fitter.probability_of_gamble(answer, lambda, gamma, noise) {
        Ok(value) -> value
        Error(_) -> 0.5
      }
      let #(choice, next_seed) = choose(p, seed)
      ladder_answers(
        lambda,
        gamma,
        noise,
        next_seed,
        items.ladder_next(bracket, choice),
        count - 1,
        [fitter.LadderAnswer(gain, choice), ..acc],
      )
    }
  }
}

fn item_answers(
  lambda: Float,
  gamma: Float,
  noise: Float,
  seed: random.Seed,
  bank: List(items.Item),
  reversed: List(fitter.Answer),
) -> #(List(fitter.Answer), random.Seed) {
  case bank {
    [] -> #(list.reverse(reversed), seed)
    [item, ..rest] -> {
      let answer = fitter.ItemAnswer(item.id, items.Gamble)
      let p = case fitter.probability_of_gamble(answer, lambda, gamma, noise) {
        Ok(value) -> value
        Error(_) -> 0.5
      }
      let #(choice, next_seed) = choose(p, seed)
      item_answers(lambda, gamma, noise, next_seed, rest, [
        fitter.ItemAnswer(item.id, choice),
        ..reversed
      ])
    }
  }
}

pub fn simulate(
  lambda: Float,
  gamma: Float,
  noise: Float,
  seed: Int,
) -> Simulated {
  let seed_value = random.new_seed(seed)
  let #(ladder, after_ladder) =
    ladder_answers(
      lambda,
      gamma,
      noise,
      seed_value,
      items.ladder_start(),
      4,
      [],
    )
  let #(answered, _) =
    item_answers(lambda, gamma, noise, after_ladder, items.item_bank(), [])

  Simulated(answers: list.append(ladder, answered))
}

fn covers(estimate: fitter.Estimate, truth: Float) -> Bool {
  estimate.low <=. truth && truth <=. estimate.high
}

fn mean(values: List(Float)) -> Float {
  case values {
    [] -> 0.0
    _ ->
      float.divide(
        list.fold(values, 0.0, fn(sum, value) { sum +. value }),
        int.to_float(list.length(values)),
      )
      |> result.unwrap(or: 0.0)
  }
}

fn run_one_with_prior(
  scenario: Case,
  seed: Int,
  lambda_prior_sd: Float,
  gamma_prior_sd: Float,
) -> #(Bool, Bool, Float, Float) {
  let simulated =
    simulate(scenario.lambda, scenario.gamma, scenario.noise, seed)
  case fitter.fit_with(simulated.answers, lambda_prior_sd, gamma_prior_sd) {
    Ok(fit) -> #(
      covers(fit.lambda, scenario.lambda),
      covers(fit.gamma, scenario.gamma),
      fit.lambda.median,
      fit.gamma.median,
    )
    Error(_) -> #(False, False, 0.0, 0.0)
  }
}

pub fn run_case(scenario: Case, runs: Int, seed: Int) -> CaseResult {
  run_case_with_prior(scenario, runs, seed, fitter.lambda_sd, fitter.gamma_sd)
}

pub fn run_case_with_prior(
  scenario: Case,
  runs: Int,
  seed: Int,
  lambda_prior_sd: Float,
  gamma_prior_sd: Float,
) -> CaseResult {
  let results =
    list.map(indices(runs), fn(index) {
      run_one_with_prior(
        scenario,
        seed + index * 7919,
        lambda_prior_sd,
        gamma_prior_sd,
      )
    })

  CaseResult(
    lambda_true: scenario.lambda,
    lambda_coverage: list.count(results, fn(hit) { hit.0 }),
    lambda_median: mean(list.map(results, fn(hit) { hit.2 })),
    gamma_true: scenario.gamma,
    gamma_coverage: list.count(results, fn(hit) { hit.1 }),
    gamma_median: mean(list.map(results, fn(hit) { hit.3 })),
    runs: runs,
  )
}

fn v_with(x: Float, alpha: Float, lambda: Float) -> Float {
  case api.value(x, alpha, 0.88, lambda) {
    Ok(value) -> value
    Error(_) -> 0.0
  }
}

fn weight(p: Float, gamma: Float) -> Float {
  case api.weight(p, gamma) {
    Ok(value) -> value
    Error(_) -> 0.5
  }
}

fn mismatch_ladder_probability(
  lambda: Float,
  gamma: Float,
  noise: Float,
  true_alpha: Float,
  gain: Float,
) -> Float {
  let v_gain = v_with(gain, true_alpha, lambda)
  let v_loss = v_with(0.0 -. 100.0, true_alpha, lambda)
  let w = weight(0.5, gamma)

  fitter.probability_from_values(
    w *. v_gain +. w *. v_loss,
    0.0,
    v_gain -. v_loss,
    noise,
  )
}

fn mismatch_item_probability(
  lambda: Float,
  gamma: Float,
  noise: Float,
  true_alpha: Float,
  item: items.Item,
) -> Float {
  let w = weight(item.chance, gamma)
  case item.domain {
    items.Gains -> {
      let v_amount = v_with(item.amount, true_alpha, lambda)
      let v_sure = v_with(item.sure, true_alpha, lambda)
      fitter.probability_from_values(w *. v_amount, v_sure, v_amount, noise)
    }
    items.Losses -> {
      let v_loss = v_with(0.0 -. item.amount, true_alpha, lambda)
      let v_sure = v_with(0.0 -. item.sure, true_alpha, lambda)
      fitter.probability_from_values(w *. v_loss, v_sure, 0.0 -. v_loss, noise)
    }
  }
}

fn mismatch_ladder_answers(
  lambda: Float,
  gamma: Float,
  noise: Float,
  true_alpha: Float,
  seed: random.Seed,
  bracket: items.Bracket,
  count: Int,
  acc: List(fitter.Answer),
) -> #(List(fitter.Answer), random.Seed) {
  case count {
    0 -> #(list.reverse(acc), seed)
    _ -> {
      let gain = items.ladder_gain(bracket)
      let p =
        mismatch_ladder_probability(lambda, gamma, noise, true_alpha, gain)
      let #(choice, next_seed) = choose(p, seed)
      mismatch_ladder_answers(
        lambda,
        gamma,
        noise,
        true_alpha,
        next_seed,
        items.ladder_next(bracket, choice),
        count - 1,
        [fitter.LadderAnswer(gain, choice), ..acc],
      )
    }
  }
}

fn mismatch_item_answers(
  lambda: Float,
  gamma: Float,
  noise: Float,
  true_alpha: Float,
  seed: random.Seed,
  bank: List(items.Item),
  reversed: List(fitter.Answer),
) -> #(List(fitter.Answer), random.Seed) {
  case bank {
    [] -> #(list.reverse(reversed), seed)
    [item, ..rest] -> {
      let p = mismatch_item_probability(lambda, gamma, noise, true_alpha, item)
      let #(choice, next_seed) = choose(p, seed)
      mismatch_item_answers(lambda, gamma, noise, true_alpha, next_seed, rest, [
        fitter.ItemAnswer(item.id, choice),
        ..reversed
      ])
    }
  }
}

pub fn run_mismatch(runs: Int, seed: Int) -> MismatchResult {
  let lambda = 2.25
  let gamma = 0.65
  let noise = 0.15
  let true_alpha = 0.7

  let results =
    list.map(indices(runs), fn(index) {
      let run_seed = random.new_seed(seed + index * 7919)
      let #(ladder, after_ladder) =
        mismatch_ladder_answers(
          lambda,
          gamma,
          noise,
          true_alpha,
          run_seed,
          items.ladder_start(),
          4,
          [],
        )
      let #(answered, _) =
        mismatch_item_answers(
          lambda,
          gamma,
          noise,
          true_alpha,
          after_ladder,
          items.item_bank(),
          [],
        )
      case fitter.fit(list.append(ladder, answered)) {
        Ok(fit) -> #(
          covers(fit.lambda, lambda),
          fit.lambda.median,
          fit.gamma.median,
        )
        Error(_) -> #(False, 0.0, 0.0)
      }
    })

  MismatchResult(
    true_alpha: true_alpha,
    assumed_alpha: 0.88,
    lambda_true: lambda,
    lambda_coverage: list.count(results, fn(hit) { hit.0 }),
    lambda_median: mean(list.map(results, fn(hit) { hit.1 })),
    gamma_median: mean(list.map(results, fn(hit) { hit.2 })),
    runs: runs,
  )
}
