import { POPPYSEED_SIGMA } from "../api";
import { ConvergenceChart } from "../components/ConvergenceChart";
import { FanChart } from "../components/FanChart";
import { PathChart } from "../components/PathChart";
import type { Lesson } from "./types";

// Every price quoted in this text is checked against optionlab by tests/test_lesson_prices.py.

export const lesson6: Lesson = {
  id: 6,
  title: "How computers price options",
  summary: "Thousands of imagined futures, and one famous formula.",
  screens: [
    {
      title: "Fair, on average",
      body: (
        <>
          <p>
            In lesson 4, a fair price was one where, on average, neither the buyer nor the seller comes out ahead.
          </p>
          <p>
            But on average over what? Over all the ways the next three months could go for Poppyseed. Nobody knows
            which one will happen, but a computer can imagine them.
          </p>
        </>
      ),
    },
    {
      title: "One future",
      body: (
        <>
          <p>Here is one imagined future for Poppyseed, and what Maya’s call would pay in it.</p>
          <PathChart companies={[{ name: "Poppyseed Bakery", sigma: POPPYSEED_SIGMA }]} showCall />
        </>
      ),
    },
    {
      title: "Fifty futures",
      body: (
        <>
          <p>Now fifty at once. In some futures the call pays a lot, and in many it pays nothing.</p>
          <FanChart sigma={POPPYSEED_SIGMA} count={50} />
        </>
      ),
    },
    {
      title: "One price from many futures",
      check: {
        question: "The computer has imagined many futures. How should it turn them into one fair price?",
        answers: [
          {
            text: "Use the future where the share does best",
            feedback: "That is the luckiest case. Maya would lose money if she charged a price that assumes it.",
          },
          {
            text: "Use the future in the middle",
            feedback: "One future can’t stand for all of them. The call pays nothing in many and a lot in some, so all of them count.",
          },
          {
            text: "Average what the call pays across all of them",
            correct: true,
            feedback: "An average counts every future: the many where the call pays nothing, and the few where it pays a lot.",
          },
        ],
      },
    },
    {
      title: "More futures, steadier answer",
      body: (
        <>
          <p>
            Press run. The computer imagines 10 futures and averages what the call pays. Then it adds more, up to
            100,000.
          </p>
          <ConvergenceChart />
          <p>
            With a few futures, the answer depends on luck. With many, the luck evens out and the answer settles
            down. This is called the <strong>Monte Carlo method</strong>, after the part of Monaco famous for its
            casino.
          </p>
          <p>
            It isn’t gambling, though. Like an insurer, the computer can’t know which future will happen, but it can
            know the average.
          </p>
        </>
      ),
      more: (
        <>
          <p>
            <strong>Likely range.</strong> The shaded band is where the true price probably is, 95 times in 100. To make
            it half as wide, the computer needs four times as many futures. One run can land closer to the formula at
            1,000 futures than at 100,000. That is luck: run it again, and the 100,000 answer barely moves.
          </p>
          <p>
            <strong>Not a forecast.</strong> In these futures the share grows, on average, at the interest rate. That is
            the rule for pricing, not a guess about Poppyseed.
          </p>
        </>
      ),
    },
    {
      title: "Which do you trust?",
      check: {
        question: "One run with 10 futures says the call is worth $7. Another with 100,000 futures says $5. Which do you trust?",
        answers: [
          {
            text: "Halfway between them, $6",
            feedback: "The two runs aren’t equally good. 100,000 futures pin the price down far better than 10, so mixing in the 10-futures answer only adds luck.",
          },
          {
            text: "$5, because with many futures the luck evens out",
            correct: true,
            feedback: "Ten futures can easily be a lucky or unlucky handful. With 100,000, the answer barely moves from run to run.",
          },
          {
            text: "Neither, because the futures are random",
            feedback: "Each future is random, but the average of many is steady. That’s what the chart showed.",
          },
        ],
      },
    },
    {
      title: "Money later is worth less",
      body: (
        <>
          <p>
            One last step. The call pays in three months, not today. And money you get later is worth a little less
            than money you have now, because money now could earn interest in the meantime.
          </p>
          <p>
            So the computer shrinks the average a little. Across all the futures, Maya’s call pays about $5.07 on
            average, three months from now. In today’s money that is $5.01: the fair price on the chart.
          </p>
        </>
      ),
    },
    {
      title: "The famous formula",
      body: (
        <>
          <p>
            In 1973, Fischer Black and Myron Scholes, with Robert Merton, found a formula that gives the exact average
            without imagining any futures at all. It’s called the <strong>Black-Scholes formula</strong>.
          </p>
          <p>
            In 1997, Scholes and Merton won the Nobel prize in economics for this work. Black had died two years
            earlier.
          </p>
          <p>
            Every fair price in lessons 4 and 5 came from this formula. On the chart a few screens back, its answer for
            Maya’s call was the blue dashed line: $5.01. The simulation closed in on it.
          </p>
          <p>The formula only works for simple options like Maya’s. Options with more complicated rules have none.</p>
        </>
      ),
      more: (
        <>
          <p>For the curious, here it is for a call:</p>
          <p className="sum">C = S·N(d₁) − K·e^(−rT)·N(d₂)</p>
          <p>
            S is the share price, K the strike, T the time in years and r the interest rate. N(d₂) is the chance, in the
            model, that the call ends up paying, and d₁ and d₂ mix in the volatility. You don’t need it for anything on this site.
          </p>
        </>
      ),
    },
    {
      title: "Why simulate at all?",
      check: {
        question: "If there is an exact formula, why do traders still use simulations like this one?",
        answers: [
          {
            text: "Many options have no formula, so simulating is the only way",
            correct: true,
            feedback: "The formula works for simple calls and puts like Maya’s. For options with more complicated rules, computers imagine futures instead.",
          },
          {
            text: "Simulations are more exact than the formula",
            feedback: "For Maya’s call the formula is exact, and a simulation is always a little off, as the chart showed.",
          },
          {
            text: "The formula is too slow for computers",
            feedback: "It’s the other way round. The formula takes a split second, and 100,000 imagined futures take much longer.",
          },
        ],
      },
    },
    {
      title: "What you know now",
      body: (
        <>
          <ul>
            <li>A fair price is the average of what an option pays over all possible futures, counted in today’s money.</li>
            <li>A computer can find it by imagining many futures and averaging: the Monte Carlo method.</li>
            <li>More futures give a steadier answer.</li>
            <li>For simple options, the Black-Scholes formula gives the same answer exactly.</li>
          </ul>
          <p>
            That’s the whole course. You can explain calls and puts, read a payoff chart, and say what moves an option’s
            price.
          </p>
        </>
      ),
      more: (
        <p>
          Every price and every imagined future on this site came from optionlab, a small Python library written for
          this project and checked against professional pricing software.
        </p>
      ),
    },
  ],
};
