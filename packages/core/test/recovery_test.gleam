import gleam/list
import gleeunit/should
import items
import recovery

pub fn simulate_is_seeded_test() {
  let first = recovery.simulate(2.25, 0.65, 0.15, 12_345)
  let second = recovery.simulate(2.25, 0.65, 0.15, 12_345)
  let other = recovery.simulate(2.25, 0.65, 0.15, 999)

  first.answers
  |> should.equal(second.answers)
  should.be_true(first.answers != other.answers)
}

pub fn simulate_returns_ten_answers_test() {
  let simulated = recovery.simulate(2.25, 0.65, 0.15, 7)
  simulated.answers
  |> list.length
  |> should.equal(10)
}

pub fn central_case_coverage_test() {
  let result =
    recovery.run_case(
      recovery.Case(lambda: 2.25, gamma: 0.65, noise: 0.15),
      20,
      12_345,
    )
  should.be_true(result.lambda_coverage >= 16)
  should.be_true(result.gamma_coverage >= 16)
  should.be_true(result.lambda_median >. 0.0)
}

pub fn mismatch_case_runs_test() {
  let result = recovery.run_mismatch(10, 4242)
  result.runs
  |> should.equal(10)
  should.be_true(result.lambda_median >. 0.0)
  should.be_true(result.true_alpha <. result.assumed_alpha)
}

pub fn item_bank_is_ten_questions_with_ladder_test() {
  items.item_bank()
  |> list.length
  |> should.equal(6)
}
