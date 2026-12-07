import api
import gleeunit
import gleeunit/should

pub fn main() {
  gleeunit.main()
}

pub fn double_test() {
  api.double(21.0)
  |> should.equal(42.0)
}
