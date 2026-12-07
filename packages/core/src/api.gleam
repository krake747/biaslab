import gleam/float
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
