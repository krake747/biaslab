import api
import gleam/float
import gleeunit/should

fn check_ce(outcomes: List(#(Float, Float)), expected: Float) -> Nil {
  let v =
    api.prospect_value(outcomes, 0.88, 0.88, 2.25)
    |> should.be_ok
  api.certainty_equivalent(v, 0.88, 0.88, 2.25)
  |> should.be_ok
  |> float.loosely_equals(with: expected, tolerating: 0.01)
  |> should.be_true
}

pub fn ce_half_of_100_test() {
  check_ce([#(100.0, 0.5), #(0.0, 0.5)], 37.38)
}

pub fn ce_small_chance_1000_test() {
  check_ce([#(1000.0, 0.05), #(0.0, 0.95)], 99.83)
}

pub fn ce_likely_100_test() {
  check_ce([#(100.0, 0.95), #(0.0, 0.05)], 76.85)
}

pub fn mixed_prospect_unverified_value_test() {
  api.prospect_value(
    [#(-200.0, 0.25), #(-50.0, 0.25), #(50.0, 0.25), #(100.0, 0.25)],
    0.88,
    0.88,
    2.25,
  )
  |> should.be_ok
  |> float.loosely_equals(with: -60.437, tolerating: 0.001)
  |> should.be_true
}

pub fn weighted_break_even_test() {
  api.prospect_value([#(274.07, 0.5), #(-100.0, 0.5)], 0.88, 0.88, 2.25)
  |> should.be_ok
  |> float.loosely_equals(with: 0.0, tolerating: 0.05)
  |> should.be_true
}

pub fn unweighted_break_even_test() {
  api.value(251.31, 0.88, 0.88, 2.25)
  |> should.be_ok
  |> float.loosely_equals(with: 129.474, tolerating: 0.01)
  |> should.be_true
}

pub fn order_invariance_test() {
  let low_first =
    api.prospect_value([#(0.0, 0.5), #(100.0, 0.5)], 0.88, 0.88, 2.25)
    |> should.be_ok
  let high_first =
    api.prospect_value([#(100.0, 0.5), #(0.0, 0.5)], 0.88, 0.88, 2.25)
    |> should.be_ok
  float.loosely_equals(low_first, with: high_first, tolerating: 0.000000001)
  |> should.be_true
}

pub fn rejects_bad_sums_test() {
  api.prospect_value([#(100.0, 0.5)], 0.88, 0.88, 2.25)
  |> should.equal(Error(api.OutOfRangeParameter))
  api.prospect_value([], 0.88, 0.88, 2.25)
  |> should.equal(Error(api.OutOfRangeParameter))
}
