import api
import gleam/float
import gleeunit/should

pub fn value_gain_test() {
  api.value(100.0, 0.88, 0.88, 2.25)
  |> should.be_ok
  |> float.loosely_equals(with: 57.544, tolerating: 0.00005)
  |> should.be_true
}

pub fn value_loss_test() {
  api.value(-100.0, 0.88, 0.88, 2.25)
  |> should.be_ok
  |> float.loosely_equals(with: -129.474, tolerating: 0.00005)
  |> should.be_true
}

pub fn value_zero_test() {
  api.value(0.0, 0.88, 0.88, 2.25)
  |> should.equal(Ok(0.0))
}

pub fn value_rejects_non_finite_test() {
  let huge = 1.0e308 *. 10.0
  api.value(huge, 0.88, 0.88, 2.25)
  |> should.equal(Error(api.NonFiniteInput))
}

pub fn value_rejects_negative_lambda_test() {
  api.value(100.0, 0.88, 0.88, -1.0)
  |> should.equal(Error(api.OutOfRangeParameter))
}

pub fn value_maps_power_error_test() {
  api.value(0.0, -1.0, 0.88, 2.25)
  |> should.equal(Error(api.UndefinedPower))
}
