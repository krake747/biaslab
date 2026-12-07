import api
import fitter
import gleeunit/should
import items

fn median_answers() -> List(fitter.Answer) {
  [
    fitter.LadderAnswer(245.0, items.Sure),
    fitter.LadderAnswer(422.5, items.Gamble),
    fitter.LadderAnswer(333.75, items.Gamble),
    fitter.LadderAnswer(289.375, items.Gamble),
    fitter.ItemAnswer("F1", items.Gamble),
    fitter.ItemAnswer("F2", items.Sure),
    fitter.ItemAnswer("F3", items.Sure),
    fitter.ItemAnswer("F4", items.Gamble),
    fitter.ItemAnswer("M1", items.Sure),
    fitter.ItemAnswer("M2", items.Gamble),
  ]
}

pub fn rejects_empty_answers_test() {
  fitter.fit([])
  |> should.equal(Error(api.OutOfRangeParameter))
}

pub fn recovers_lambda_and_gamma_test() {
  let fit =
    fitter.fit(median_answers())
    |> should.be_ok
  should.be_true(fit.lambda.low <=. 2.25)
  should.be_true(fit.lambda.high >=. 2.25)
  should.be_true(fit.lambda.median >=. 1.8 && fit.lambda.median <=. 3.5)
  should.be_true(fit.gamma.median >=. 0.4 && fit.gamma.median <=. 0.95)
  should.be_true(fit.gamma.low <=. fit.gamma.median)
  should.be_true(fit.gamma.median <=. fit.gamma.high)
  should.be_true(fit.tau.low <=. fit.tau.median)
}

pub fn deterministic_test() {
  let first =
    fitter.fit(median_answers())
    |> should.be_ok
  let second =
    fitter.fit(median_answers())
    |> should.be_ok
  first
  |> should.equal(second)
}

pub fn rejects_unknown_items_test() {
  fitter.fit([fitter.ItemAnswer("NOPE", items.Gamble)])
  |> should.equal(Error(api.OutOfRangeParameter))
}
