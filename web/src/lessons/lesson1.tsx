import { UseItOrNot } from "../components/UseItOrNot";
import type { Lesson } from "./types";

export const lesson1: Lesson = {
  id: 1,
  title: "What is an option?",
  summary: "A small fee today for a choice later.",
  screens: [
    {
      title: "A small piece of a bakery",
      body: (
        <>
          <p>
            Poppyseed Bakery doesn’t belong to one person. Its ownership is split into many equal pieces
            called <strong>shares</strong>, and anyone can buy one.
          </p>
          <p>Today, one share costs $100.</p>
          <p>
            That price keeps moving. If the bakery does well, more people want a share and the price tends to
            rise. If business is bad, it tends to fall. Nobody knows for sure where it will be in three months.
          </p>
        </>
      ),
    },
    {
      title: "Maya offers you a deal",
      body: (
        <>
          <p>
            You think Poppyseed shares will go up, but you don’t want to spend $100 today. Maya, who owns a
            share, makes you an offer:
          </p>
          <blockquote>
            Pay me $5 now. In three months you can buy my share for $100, even if it costs far more by then. If
            you don’t want it, just don’t buy it.
          </blockquote>
          <p>
            You would be paying $5 for a choice. Finance has a name for a deal like this: an{" "}
            <strong>option</strong>.
          </p>
        </>
      ),
    },
    {
      title: "What did you buy?",
      check: {
        question: "You accept, and pay Maya $5. What do you have now?",
        answers: [
          {
            text: "One share of Poppyseed Bakery",
            feedback: "Maya still owns the share. You can buy it from her in three months, for $100.",
          },
          {
            text: "The right to buy a share for $100 in three months",
            correct: true,
            feedback: "You have the right to buy, and you can decide later whether to use it.",
          },
          {
            text: "A promise that the share price will go up",
            feedback: "Nobody can promise that. The deal fixes the price you would pay, not what the share will be worth.",
          },
        ],
      },
    },
    {
      title: "Three words you’ll hear a lot",
      body: (
        <>
          <p>Every option has these three parts. Here they are in your deal with Maya.</p>
          <dl>
            <div>
              <dt>Premium</dt>
              <dd>What you pay for the option: $5. You don’t get it back.</dd>
            </div>
            <div>
              <dt>Strike price</dt>
              <dd>The fixed price you can buy the share at: $100.</dd>
            </div>
            <div>
              <dt>Expiry</dt>
              <dd>The date the option ends: three months from now.</dd>
            </div>
          </dl>
        </>
      ),
    },
    {
      title: "Three months later",
      body: (
        <>
          <p>It’s expiry day. Move the slider to try different share prices.</p>
          <UseItOrNot strike={100} premium={5} />
        </>
      ),
    },
    {
      title: "A bad season",
      check: {
        question: "Suppose the bakery had a bad few months, and on expiry day a share costs $70. What happens?",
        answers: [
          {
            text: "You have to buy Maya’s share for $100",
            feedback: "You never have to. Paying $100 for something that costs $70 would be a bad buy, so you can say no.",
          },
          {
            text: "Maya gives your $5 back",
            feedback: "Maya keeps the $5 whatever happens. That was the price of having the choice.",
          },
          {
            text: "You walk away, and have lost $5",
            correct: true,
            feedback: "The share fell by $30, but you only lose the $5 premium. You can’t lose more than that.",
          },
        ],
      },
    },
    {
      title: "Why would Maya agree?",
      body: (
        <>
          <p>Maya gets $5 today, and keeps it whatever happens. If you walk away, she still has her share too.</p>
          <p>
            In return, she gives up the choice. If a share costs $150 on expiry day and you want to buy, she has
            to sell you hers for $100.
          </p>
          <p>So the two sides are different. You have a right. Maya has a duty, and the $5 is her pay for it.</p>
        </>
      ),
    },
    {
      title: "Who gets to choose?",
      check: {
        question: "On expiry day a share costs $130. Who decides whether Maya’s share is sold for $100?",
        answers: [
          {
            text: "You do",
            correct: true,
            feedback: "You paid for the choice. If you say yes, Maya has to sell.",
          },
          {
            text: "Maya does",
            feedback: "Maya would love to say no and keep a $130 share. But she took your $5, so the choice is yours.",
          },
          {
            text: "You both have to agree",
            feedback: "You both agreed three months ago, when you paid the $5. Now only you choose.",
          },
        ],
      },
    },
    {
      title: "What you know now",
      body: (
        <>
          <ul>
            <li>An option gives you the right to do something later, and you never have to use it.</li>
            <li>You pay a premium for that choice, and it’s the most you, the buyer, can lose.</li>
            <li>The person who sells you the option has to do their part if you use it.</li>
          </ul>
          <p>
            We made up the $5. Lesson 4 looks at what makes an option cheap or expensive. First, lesson 2 takes a
            closer look at options to buy, like yours.
          </p>
          <p className="note">
            Real options are mostly traded on an exchange, a marketplace for shares and options, between people who
            never meet. In the US, one option usually covers 100 shares. The idea is the same as your deal with Maya.
          </p>
        </>
      ),
    },
  ],
};
