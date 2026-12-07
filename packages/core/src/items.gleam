import api
import gleam/float
import gleam/list
import gleam/result

pub type Choice {
  Gamble
  Sure
}

pub type Item {
  Item(id: String, chance: Float, amount: Float, sure: Float, domain: Domain)
}

pub type Domain {
  Gains
  Losses
}

pub const ladder_loss: Float = 100.0

pub const ladder_low: Float = 100.0

pub const ladder_high: Float = 600.0

pub const ladder_first: Float = 245.0

pub type Bracket {
  Bracket(low: Float, high: Float)
}

pub fn item_bank() -> List(Item) {
  [
    Item("F1", 0.05, 1000.0, 50.0, Gains),
    Item("F2", 0.95, 100.0, 90.0, Gains),
    Item("F3", 0.05, 1000.0, 50.0, Losses),
    Item("F4", 0.95, 100.0, 90.0, Losses),
    Item("M1", 0.5, 100.0, 40.0, Gains),
    Item("M2", 0.2, 500.0, 100.0, Gains),
  ]
}

pub fn item_by_id(id: String) -> Result(Item, Nil) {
  case list.find(item_bank(), fn(item) { item.id == id }) {
    Ok(item) -> Ok(item)
    Error(_) -> Error(Nil)
  }
}

fn signed(item: Item) -> Float {
  case item.domain {
    Gains -> item.amount
    Losses -> 0.0 -. item.amount
  }
}

fn signed_sure(item: Item) -> Float {
  case item.domain {
    Gains -> item.sure
    Losses -> 0.0 -. item.sure
  }
}

fn gamble_outcomes(item: Item) -> List(#(Float, Float)) {
  [#(signed(item), item.chance), #(0.0, 1.0 -. item.chance)]
}

pub fn predicted_choice(
  item: Item,
  alpha: Float,
  beta: Float,
  lambda: Float,
) -> Result(Choice, api.CoreError) {
  use gamble <- result.try(api.prospect_value(
    gamble_outcomes(item),
    alpha,
    beta,
    lambda,
  ))
  use sure <- result.try(api.value(signed_sure(item), alpha, beta, lambda))
  case gamble >. sure {
    True -> Ok(Gamble)
    False -> Ok(Sure)
  }
}

pub fn certainty_equivalent_of(
  item: Item,
  alpha: Float,
  beta: Float,
  lambda: Float,
) -> Result(Float, api.CoreError) {
  use v <- result.try(api.prospect_value(
    gamble_outcomes(item),
    alpha,
    beta,
    lambda,
  ))
  api.certainty_equivalent(v, alpha, beta, lambda)
}

pub fn ladder_start() -> Bracket {
  Bracket(ladder_low, ladder_high)
}

pub fn ladder_gain(bracket: Bracket) -> Float {
  case bracket {
    Bracket(low, high) ->
      case low == ladder_low && high == ladder_high {
        True -> ladder_first
        False -> { low +. high } *. 0.5
      }
  }
}

pub fn ladder_next(bracket: Bracket, choice: Choice) -> Bracket {
  let gain = ladder_gain(bracket)
  case choice {
    Gamble -> Bracket(bracket.low, gain)
    Sure -> Bracket(gain, bracket.high)
  }
}

pub fn ladder_ratio(bracket: Bracket) -> Result(Float, api.CoreError) {
  float.divide(ladder_gain(bracket), by: ladder_loss)
  |> result.map_error(fn(_) { api.UndefinedPower })
}

pub fn lambda_from_ratio(
  ratio: Float,
  alpha: Float,
) -> Result(Float, api.CoreError) {
  api.value(ratio, alpha, alpha, 1.0)
}
