---
title: "Hyper-Personalisation Without the Creep Factor"
date: 2026-08-05
category: Personalisation
tags: [Personalisation, Customer Behaviour, Product, Ethics]
summary: "The difference between a system that feels helpful and one that feels like surveillance is rarely the model. It is what the system reveals it knows, and when."
---

There is a line that personalisation crosses and once it is crossed you do not get
the customer back.

The classic version is the retailer who works out someone is pregnant before their
family does. Less dramatic versions happen constantly: an ad for the thing you
mentioned out loud, a recommendation based on a page you viewed once in a private
window, a "welcome back" that names a device you were not using.

What interests me is that none of these are modelling failures. The model was
correct. That is precisely the problem. The system knew something true, and
*displayed* that it knew, and the display is what felt invasive.

So the engineering question is not "how accurate can we be" but "what should the
system be willing to reveal that it knows."

## Three dials, not one

Most personalisation discussions collapse into a single dial labelled "how much
personalisation". It is more useful to separate three.

**Inference depth**. How much the system derives about someone beyond what they
told you. From "you viewed three jackets" to "you are probably shopping for a winter
holiday in a cold country."

**Disclosure**. How much of that inference is visible in the output. The same
inference can produce "Jackets you might like" or "For your trip to the mountains."

**Reach**. How far the inference travels. Within a session, across sessions, across
devices, across channels into email and SMS.

Discomfort is almost entirely a function of disclosure and reach, not inference
depth. Infer as much as you like. Be careful what you say out loud, and be very
careful about carrying it into a channel the person did not expect.

That reframing is practical. It means you do not have to make your model dumber to
make your product feel respectful.

## The rules I settled on

**Only reveal what the person can trace back.** If someone cannot reconstruct why
they are seeing something, it reads as surveillance. "Because you viewed X" is
traceable. "Because people like you bought this" is not, and it invites the question
*what do you think I'm like?*

**Keep sensitive inferences internal.** Health, finances, relationships, religion,
anything involving children. You may be able to infer these and they may even improve
your metrics. Surface them and you have made a promise about your data handling that
you almost certainly cannot keep.

**Channel reach needs its own consent.** On-site personalisation is expected. The
same inference arriving as an SMS at 9 pm is not the same act. People model channels
differently and a system that ignores that will feel like it followed them home.

**Decay aggressively.** A product viewed six months ago should carry almost no
weight. Systems that remember forever feel uncanny, and they are also wrong, most
preferences are not that stable. Exponential decay with a half-life measured in days
or a few weeks solves a product problem and a modelling problem at once.

**Make it correctable.** A visible "not interested" is worth more than it appears.
Not for the training signal, though that is useful. It is the presence of a control
that changes how the whole surface feels. The difference between being profiled and
being served.

## Segments are usually enough

The word "hyper-personalisation" implies an audience of one, and there is a quiet
assumption that this is strictly better. In my experience it is often worse, for three
reasons.

**Thin data per person.** Most users have a handful of interactions. An
individual-level model trained on five events is fitting noise with great
confidence. A segment model pools data and is more robust where it matters most.
On the people you know least about.

**Nothing to generalise from.** Pure individual personalisation can only show you
more of what you have already seen. Segments bring in behaviour from similar people,
which is where genuine discovery comes from. A customer who only ever sees echoes of
their own history will get bored.

**Explainability.** "Popular with people buying winter gear" is a sentence you can
show a user and a sentence you can defend to a regulator. "Our model scored this
0.87 for you" is neither.

The architecture I keep returning to is segments as the base layer, with individual
signals as a re-ranking adjustment on top. The segment decides roughly what to show.
The individual history reorders it and filters out what they already own. You get
most of the benefit of personalisation and keep the robustness and explainability of
segmentation.

## The test I use

Before shipping any personalised surface, I write the sentence the system is
implicitly saying, in plain language, and read it as though I were the customer.

- "Because you looked at running shoes, here are more running shoes.", Fine.
- "Because you bought running shoes last March and have not bought any since, here is
  a reminder.", Getting intrusive. The specificity of the date is doing the damage.
- "Because your browsing suggests you are training for a marathon, here is a plan.".
  Too far. The inference may be correct and it is not mine to announce.

Same underlying model, three very different products. The only thing that changed is
what the interface admitted it knew.

> If you would be uncomfortable saying it to a customer's face in a shop, do not say
> it in a carousel.

## When the metric tells you to do the wrong thing

The uncomfortable part of this work is that the invasive version usually performs
better in the short term. Specificity converts. "We noticed you were looking at this
last Tuesday" will beat "You might like this" on click-through, reliably, in an A/B
test.

So the metric will tell you to cross the line. If your decision rule is "ship
whatever wins the test", you will cross it, and you will be able to justify every
individual step.

Two things keep this honest.

**Measure the slow number too.** Click-through moves in days. Trust moves in months,
and it shows up as unsubscribes, notification permissions being revoked, sessions
getting shorter, and a quiet decline in direct traffic. None of those appear in the
two-week readout of your experiment. If the only metrics in the room are fast ones,
the fast ones will always win the argument.

**Decide the line before you see the numbers.** Write down what the system will never
reveal, as a rule, while nobody is under pressure to hit a target. Sensitive
inference categories, channel boundaries, maximum lookback for an explanation. Then a
winning test that violates the rule is not a hard judgement call, it is simply out
of scope, and the conversation is five minutes rather than an argument.

This is the same discipline as a latency budget or an error budget. You set the
constraint first, and then you optimise inside it. Optimising first and discovering
the constraint afterwards is how products end up somewhere nobody intended.

> Every creepy personalisation feature was shipped by someone who ran a test and won
> it.

## And the boring part

None of this works without the unglamorous data hygiene underneath: knowing which
fields are sensitive, being able to delete a user's history in full when they ask,
not letting inferred attributes leak into logs that go to third parties, and being
able to answer "why did this person see this" six months later.

That last one is worth building early. The day someone asks, a customer, a
colleague, a regulator. You will either have an answer or you will have a
reconstruction. Log the inputs and the reason alongside every personalised
impression. It costs almost nothing and it is the difference between a system you can
stand behind and one you can only apologise for.
