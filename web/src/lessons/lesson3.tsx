import { PayoffChart, type Line } from "../components/PayoffChart";
import { putPayoff } from "../payoff";
import type { Lesson } from "./types";

// Maya's new deal: a $4 premium for the right to sell at $100, and a share bought for $100.
const yourPut: Line = { name: "Your put", profit: (sharePrice) => putPayoff(sharePrice, 100) - 4 };
const shareAlone: Line = { name: "Share alone", profit: (sharePrice) => sharePrice - 100 };
const shareWithPut: Line = {
  name: "Share with put",
  profit: (sharePrice) => shareAlone.profit(sharePrice) + yourPut.profit(sharePrice),
};

export const lesson3: Lesson = {
  id: 3,
  title: "Puts and insurance",
  summary: "The right to sell, and how it protects you.",
  screens: [
    {
      title: "Now you own a share",
      body: (
        <>
          <p>Time for a new story. This time you bought a Poppyseed share yourself, for $100.</p>
          <p>
            You like the bakery and want to keep the share. But a big café is opening across the street, and you
            worry that the share price could fall a lot in the next three months.
          </p>
          <p>You could sell now, but then you would miss out if the bakery does well. Is there another way?</p>
        </>
      ),
    },
    {
      title: "Maya has another deal",
      body: (
        <>
          <blockquote>
            Pay me $4 now. In three months you can sell me your share for $100, even if it’s worth far less by
            then. If you’d rather keep it, keep it.
          </blockquote>
          <p>
            This is an option too, but it lets you <strong>sell</strong> instead of buy. It’s named a{" "}
            <strong>put</strong>.
          </p>
          <p>The words you know still work. The premium is $4, the strike price is $100, and expiry is in three months.</p>
        </>
      ),
    },
    {
      title: "What can you do now?",
      check: {
        question: "You pay Maya the $4. On expiry day a share costs $80. What does your put let you do?",
        answers: [
          {
            text: "Buy a share from Maya for $80",
            feedback: "Anyone can buy a share for $80 that day. Your put is about selling, at the strike price.",
          },
          {
            text: "Sell your share to Maya for $100",
            correct: true,
            feedback: "Everyone else would pay you $80, but Maya has to pay $100. That makes the put worth $20 that day.",
          },
          {
            text: "Nothing, because the price went down",
            feedback: "A fall is exactly when a put is useful. It fixes the price you can sell at.",
          },
        ],
      },
    },
    {
      title: "Your put as a picture",
      body: (
        <>
          <p>Here is the put by itself, as if you had no share. It gains when the price falls.</p>
          <PayoffChart lines={[yourPut]} />
          <p>
            How, without a share? If a share costs $60 on expiry day, you could buy one for $60 and sell it to Maya
            for $100. That’s $40, minus the $4 premium: $36 ahead.
          </p>
        </>
      ),
    },
    {
      title: "Good news for the bakery",
      check: {
        question: "The café never opens, and on expiry day a share costs $130. What do you do with your put?",
        answers: [
          {
            text: "Let it end, and lose the $4 premium",
            correct: true,
            feedback: "You wouldn’t sell for $100 what is worth $130. The put cost you $4, and your share gained $30.",
          },
          {
            text: "Sell your share to Maya for $100, because you have to",
            feedback: "You never have to. A put is a right, just like a call, and here using it would cost you $30.",
          },
          {
            text: "Collect $30 from Maya, because the share rose by $30",
            feedback: "That would be a call. A put pays when the price falls below $100. At $130 it pays nothing, so you let it end.",
          },
        ],
      },
    },
    {
      title: "Your share and your put",
      body: (
        <>
          <p>Now look at your share with the put, next to the share alone.</p>
          <PayoffChart lines={[shareWithPut, shareAlone]} />
        </>
      ),
    },
    {
      title: "The worst case",
      check: {
        question: "The café is a huge success, and a share costs only $50 on expiry day. You have your share and your put. How do you end up?",
        answers: [
          {
            text: "$50 behind",
            feedback: "That is the share alone. With the put, you can still sell it to Maya for $100.",
          },
          {
            text: "$46 ahead",
            feedback: "That is the put alone. Your share also lost $50, so count both.",
          },
          {
            text: "$4 behind",
            correct: true,
            feedback: "You bought the share for $100 and sell it for $100. Only the $4 premium is gone.",
          },
        ],
      },
    },
    {
      title: "It works like insurance",
      body: (
        <>
          <p>
            Think of insuring a bike. You pay a small amount, and if it gets stolen, the insurer covers the loss. If
            nothing happens, you don’t get your money back, but you slept better.
          </p>
          <p>
            A put does this for a share. However far the price falls, you can sell for $100. And if it rises, you
            still gain, only $4 less.
          </p>
          <p>The protection isn’t free, and it ends on expiry day. After that, you would need a new put.</p>
        </>
      ),
      more: (
        <>
          <p>
            <strong>In real markets.</strong> Options like these are bought and sold every day on exchanges, for
            shares of real companies. Big investors who own many shares buy puts to protect them, just like you did
            here. A share with a put is called a <strong>protective put</strong>.
          </p>
          <p>
            One difference from Maya: on an exchange you never meet the other side. The exchange stands in the
            middle and makes sure every promise is kept.
          </p>
        </>
      ),
    },
    {
      title: "What you know now",
      body: (
        <>
          <ul>
            <li>A call is the right to buy. It gains when the share price rises.</li>
            <li>A put is the right to sell. It gains when the share price falls.</li>
            <li>The most the buyer of either one can lose is the premium.</li>
            <li>A share with a put is insured: your loss has a limit, and you can still gain.</li>
          </ul>
          <p>The call cost $5 and the put cost $4. Lesson 4 looks at where prices like these come from.</p>
        </>
      ),
    },
  ],
};
