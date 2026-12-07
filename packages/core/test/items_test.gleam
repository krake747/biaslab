import gleam/float
import gleam/list
import gleeunit/should
import items

fn item(id: String) -> items.Item {
  items.item_by_id(id)
  |> should.be_ok
}

fn close(a: Float, b: Float) -> Bool {
  float.loosely_equals(a, with: b, tolerating: 0.2)
}

pub fn bank_has_six_items_test() {
  items.item_bank()
  |> list.length
  |> should.equal(6)
}

pub fn predicted_pattern_matches_1992_test() {
  let predicted = fn(id) {
    items.predicted_choice(item(id), 0.88, 0.88, 2.25)
    |> should.be_ok
  }
  predicted("F1")
  |> should.equal(items.Gamble)
  predicted("F2")
  |> should.equal(items.Sure)
  predicted("F3")
  |> should.equal(items.Sure)
  predicted("F4")
  |> should.equal(items.Gamble)
  predicted("M1")
  |> should.equal(items.Sure)
  predicted("M2")
  |> should.equal(items.Gamble)
}

pub fn certainty_equivalents_match_1992_test() {
  let ce = fn(id) {
    items.certainty_equivalent_of(item(id), 0.88, 0.88, 2.25)
    |> should.be_ok
  }
  should.be_true(close(ce("F1"), 99.83))
  should.be_true(close(ce("F2"), 76.85))
  should.be_true(close(ce("F3"), -82.62))
  should.be_true(close(ce("F4"), -83.12))
  should.be_true(close(ce("M1"), 37.38))
  should.be_true(close(ce("M2"), 108.5))
}

pub fn ladder_starts_at_245_test() {
  items.ladder_gain(items.ladder_start())
  |> should.equal(245.0)
}

pub fn ladder_bisects_on_gamble_test() {
  let bracket = items.ladder_next(items.ladder_start(), items.Gamble)
  items.ladder_gain(bracket)
  |> should.equal(172.5)
  bracket.high
  |> should.equal(245.0)
}

pub fn ladder_bisects_on_sure_test() {
  let bracket = items.ladder_next(items.ladder_start(), items.Sure)
  items.ladder_gain(bracket)
  |> should.equal(422.5)
  bracket.low
  |> should.equal(245.0)
}

pub fn ladder_stays_in_bounds_test() {
  let bracket = rec(items.ladder_start(), 4)
  should.be_true(bracket.low >=. 100.0)
  should.be_true(bracket.high <=. 600.0)
  let gain = items.ladder_gain(bracket)
  should.be_true(gain >=. 100.0 && gain <=. 600.0)
}

pub fn lambda_recovers_from_ratio_test() {
  items.lambda_from_ratio(2.5131, 0.88)
  |> should.be_ok
  |> close(2.25)
  |> should.be_true
}

fn rec(bracket: items.Bracket, steps: Int) -> items.Bracket {
  case steps {
    0 -> bracket
    _ -> rec(items.ladder_next(bracket, items.Gamble), steps - 1)
  }
}
