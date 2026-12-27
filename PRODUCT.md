# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Women anywhere, at any fitness level from beginner to advanced. Georgian, English and Spanish speakers count equally. They train at home or in a gym and want help deciding what to do and keeping track of it.

The app also supports women who are pregnant or postpartum.

## Product Purpose

Fitwomen is a fitness web app that brings workouts, programs, meal plans, cycle tracking, progress and reminders together, so a woman can plan and follow her training without switching between apps.

Success measures are undecided.

## Positioning

Everything in one place: workouts, meals, cycle and reminders work together in one app instead of being spread across separate ones.

## Operating Context

- Used mainly on a phone, including during a workout with the step-by-step player. It can be installed to the home screen.
- A five-step onboarding asks for goal, level, training days, equipment, body measurements, pregnancy or postpartum status, cycle, diet and allergies.
- Content is edited by an administrator at `/admin`.

## Capabilities and Constraints

- Phone comes first. Larger screens come second.
- Interface and content exist in Georgian (`ka`), English (`en`) and Spanish (`es`).
- There are no accounts yet. Profile, cycle, workouts and weights are stored in the browser, and clearing browser data deletes them.
- The server stores user data only when notifications are turned on: push address, language, time zone, reminder settings and next expected period date.
- Premium is a lock without payment. No price is set.
- Cycle tracking is paused during pregnancy.
- Undecided: whether the name Fitwomen is final, and whether the app stays usable without an account.

## Evidence on Hand

- Starter exercises, workouts, programs and meals: `src/content/`.
- Exercise photos: `public/exercises/`, from free-exercise-db. Their original source must be checked before commercial use, and the README plans to replace them.
- App icons: `public/icon-192.png`, `public/icon-512.png`.
- There are no testimonials, user numbers, press, prices or expert endorsements. Do not invent them.
- Prenatal and postnatal workouts have not been reviewed by a qualified professional, and the Georgian and Spanish texts have not been reviewed by a native editor. Do not claim otherwise.

## Product Principles

1. Design for the phone first, then adapt to larger screens.
2. Make workouts, meals, cycle and reminders feel like one product, not separate tools.
3. Serve every level: beginners are never lost and advanced users are never slowed down.
4. Treat Georgian, English and Spanish as equals. Every screen must work in all three.
5. Treat cycle, pregnancy and body data as sensitive, and be honest about where it is stored.
