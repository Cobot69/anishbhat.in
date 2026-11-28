---
title: "Add to Cart Is Lying to You"
date: 2026-11-18
category: Signals
tags: [Recommendations, Customer Behaviour]
summary: "The strongest-looking signal in your behavioural dataset is often the one most contaminated by intent you cannot see."
---

Every behavioural model I have built has wanted to lean on add-to-cart. It is the
most tempting event in the log: rarer than a view, far more common than a purchase,
and it looks like a clean declaration of intent.

It is not. At least three different behaviours produce the identical event.

**Genuine intent.** The person wants the thing and will probably buy it. This is the
one you think you are modelling.

**The cart as a wishlist.** There is no wishlist feature, or it is buried, so the cart
becomes a holding pen. These items sit for weeks. Treating them as positive labels
teaches your model that *considering* and *wanting* are the same thing.

**The shipping-threshold probe.** "Free delivery over ₹1,499." Someone sitting at
₹1,200 adds a cheap item purely to see what the total does, then removes it. The
product itself is irrelevant to them. You have just recorded a strong positive for an
item they actively rejected.

On the storefront I ran, the third pattern clustered hard around a handful of
low-price accessories. They had excellent add-to-cart rates and poor everything else,
and the model loved them for it. It kept pushing a pair of ₹299 socks at people
browsing jackets.

The fix was not to drop the event. It was to stop treating it as atomic:

- **Survives ten minutes in the cart**, strong positive.
- **Removed in the same session**. Weak negative, not a positive.
- **Crosses a shipping threshold within sixty seconds**, ignored entirely.

Three rules, written in an afternoon. The socks stopped following people around.

The general lesson is that an event name describes what the system recorded, not what
the person meant. Before you weight a signal, go and watch twenty real sessions that
produced it. You will almost always find at least two populations hiding under one
label.
