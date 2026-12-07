import api
import gleam/float
import gleam/list
import gleeunit/should
import qcheck

fn must_ok(r: Result(Float, api.CoreError)) -> Float {
  case r {
    Ok(v) -> v
    Error(_) -> panic as "expected Ok on valid property input"
  }
}

fn v(x: Float) -> Float {
  must_ok(api.value(x, 0.88, 0.88, 2.25))
}

fn w_gain(p: Float) -> Float {
  must_ok(api.weight_gain(p))
}

pub fn weight_increasing_test() {
  use p <- qcheck.given(qcheck.bounded_float(0.0, 1.0))
  use q <- qcheck.given(qcheck.bounded_float(0.0, 1.0))
  case p <. q {
    True -> should.be_true(w_gain(p) <=. w_gain(q))
    False -> Nil
  }
}

pub fn weight_overweight_small_test() {
  use p <- qcheck.given(qcheck.bounded_float(0.01, 0.2))
  should.be_true(w_gain(p) >. p)
}

pub fn weight_underweight_large_test() {
  use p <- qcheck.given(qcheck.bounded_float(0.6, 0.99))
  should.be_true(w_gain(p) <. p)
}

pub fn weights_sum_to_one_test() {
  use u <- qcheck.given(qcheck.bounded_float(0.05, 0.95))
  use t <- qcheck.given(qcheck.bounded_float(0.05, 0.95))
  let lo = float.min(u, t)
  let hi = float.max(u, t)
  let total =
    w_gain(lo) +. { w_gain(hi) -. w_gain(lo) } +. { w_gain(1.0) -. w_gain(hi) }
  float.loosely_equals(total, with: 1.0, tolerating: 0.000000001)
  |> should.be_true
}

pub fn value_increasing_test() {
  use x <- qcheck.given(qcheck.bounded_float(-1000.0, 1000.0))
  use y <- qcheck.given(qcheck.bounded_float(-1000.0, 1000.0))
  case x <. y {
    True -> should.be_true(v(x) <. v(y))
    False -> Nil
  }
}

pub fn value_concave_gains_test() {
  use a <- qcheck.given(qcheck.bounded_float(0.0, 500.0))
  use d <- qcheck.given(qcheck.bounded_float(0.0001, 500.0))
  let slope_ab = v(a +. d) -. v(a)
  let slope_bc = v(a +. 2.0 *. d) -. v(a +. d)
  should.be_true(slope_ab >. slope_bc)
}

pub fn value_convex_losses_test() {
  use a <- qcheck.given(qcheck.bounded_float(-500.0, -1.0))
  use t <- qcheck.given(qcheck.bounded_float(0.0001, 1.0))
  let d = t *. { float.negate(a) /. 2.0 }
  let slope_ab = v(a +. d) -. v(a)
  let slope_bc = v(a +. 2.0 *. d) -. v(a +. d)
  should.be_true(slope_ab <. slope_bc)
}

pub fn value_reflection_test() {
  use x <- qcheck.given(qcheck.bounded_float(0.01, 1000.0))
  float.loosely_equals(
    v(float.negate(x)),
    with: -2.25 *. v(x),
    tolerating: 0.000000001,
  )
  |> should.be_true
}

pub fn dominance_test() {
  use hi <- qcheck.given(qcheck.bounded_float(100.0, 1000.0))
  use lo <- qcheck.given(qcheck.bounded_float(50.0, 99.0))
  let better = [#(hi, 0.5), #(lo, 0.5)]
  let worse = [#(hi -. 50.0, 0.5), #(lo -. 50.0, 0.5)]
  let v_better = must_ok(api.prospect_value(better, 0.88, 0.88, 2.25))
  let v_worse = must_ok(api.prospect_value(worse, 0.88, 0.88, 2.25))
  should.be_true(v_better >. v_worse)
}

pub fn scale_invariance_test() {
  use k <- qcheck.given(qcheck.bounded_float(0.5, 3.0))
  let base = [#(100.0, 0.5), #(-50.0, 0.5)]
  let scaled = list.map(base, fn(o) { #(o.0 *. k, o.1) })
  let v_base = must_ok(api.prospect_value(base, 0.88, 0.88, 2.25))
  let v_scaled = must_ok(api.prospect_value(scaled, 0.88, 0.88, 2.25))
  let factor = must_ok(api.value(k, 0.88, 0.88, 2.25))
  float.loosely_equals(v_scaled, with: factor *. v_base, tolerating: 0.000001)
  |> should.be_true
}
