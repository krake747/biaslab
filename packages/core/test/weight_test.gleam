import api
import gleam/float
import gleeunit/should

fn check_gain(p: Float, expected: Float) -> Nil {
  api.weight_gain(p)
  |> should.be_ok
  |> float.loosely_equals(with: expected, tolerating: 0.00005)
  |> should.be_true
}

pub fn weight_midpoints_test() {
  api.weight_gain(0.5)
  |> should.be_ok
  |> float.loosely_equals(with: 0.4206, tolerating: 0.00005)
  |> should.be_true
  api.weight_loss(0.5)
  |> should.be_ok
  |> float.loosely_equals(with: 0.454, tolerating: 0.00005)
  |> should.be_true
}

pub fn weight_table_test() {
  check_gain(0.01, 0.0553)
  check_gain(0.02, 0.0811)
  check_gain(0.05, 0.1316)
  check_gain(0.95, 0.7932)
  check_gain(0.98, 0.871)
  check_gain(0.99, 0.9116)
}

pub fn weight_edges_test() {
  api.weight_gain(0.0)
  |> should.equal(Ok(0.0))
  api.weight_gain(1.0)
  |> should.equal(Ok(1.0))
}

pub fn weight_rejects_out_of_range_test() {
  api.weight_gain(1.5)
  |> should.equal(Error(api.OutOfRangeParameter))
  api.weight_gain(-0.1)
  |> should.equal(Error(api.OutOfRangeParameter))
}

pub fn weight_rejects_non_finite_test() {
  let huge = 1.0e308 *. 10.0
  api.weight(huge, 0.61)
  |> should.equal(Error(api.NonFiniteInput))
  api.weight(0.5, huge)
  |> should.equal(Error(api.NonFiniteInput))
}

pub fn weight_rejects_zero_gamma_test() {
  api.weight(0.5, 0.0)
  |> should.equal(Error(api.UndefinedPower))
}
