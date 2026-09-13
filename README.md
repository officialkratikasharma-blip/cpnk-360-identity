# CPNK Identity Hub

Build the FINAL production-quality demo website for CHEMISTRY POINT NK (CPNK), called CPNK 360°.

This is a premium digital student identity system for every CPNK student.

IMPORTANT:

I am not a developer.

Do not ask me technical questions.

Make the design and implementation decisions yourself.

Build the complete working website from this single instruction.

The final result should be something where, after the demo is finished, the only major task remaining is entering real student details.

================================================

BRAND

================================================

CHEMISTRY POINT NK

CPNK 360°

Tagline:

"Premium Experience. For Every CPNK Student."

The product is NOT a normal coaching institute website.

It is a premium student identity platform.

It combines:

Digital Student ID

Student Profile

Academic Snapshot

Progress

Recognition

Benefits

Question Bank

Memory Book

Student Access

QR Identity

The experience should make a student think:

"Wow. This is actually my CPNK identity."

Parents should think:

"I can quickly understand how my child is doing."

================================================

DESIGN

================================================

Premium.

Minimal.

Modern.

Future-oriented.

Gen-Z but professional.

Visual inspiration:

Apple

Tesla

Pentagram

Nike

premium education technology

Do NOT make it look like a typical Indian coaching website.

Use:

matte ivory

warm beige

off-white

black

charcoal

very restrained CPNK maroon

subtle warm gold

Use elegant typography, generous whitespace,

thin borders, sophisticated cards and subtle animations.

No:

- excessive gradients

- childish illustrations

- clutter

- cheesy motivational quotes

- generic dashboard appearance

- excessive charts

- excessive maroon

- unnecessary information

================================================

STUDENT EXPERIENCE

================================================

Create a student profile accessible through:

/student/CPNK001

and the same reusable system for any student ID.

Do NOT create separate pages for every student.

Create ONE reusable profile system.

Hero:

CPNK 360°

Student Name

CPNK001

Class 12 · Nucleus

Academic Session 2026–27

✓ Verified CPNK Student

Headline:

"Your identity. Your progress. Your CPNK journey."

================================================

STUDENT SNAPSHOT

================================================

Display:

Average

86%

Highest

96%

Attendance

94%

Improvement

+8%

Tests

3

Make these look premium rather than like a spreadsheet.

================================================

PROGRESS

================================================

Section:

"Your Progress"

Show:

Average

Highest

Attendance

Improvement

Then show test performance:

Test

Subject

Date

Marks

Percentage

Keep analytics simple.

================================================

TEACHER NOTE

================================================

Section:

"One Note From Your Teacher"

Display a personalised teacher note.

================================================

RECOGNITION

================================================

Section:

"Recognition"

Premium achievement cards.

Show:

Achievement title

Description

Date

================================================

MY CPNK ID

================================================

Create a premium digital ID card containing:

CPNK logo

Student name

Student ID

Class

Session

QR code

Verified CPNK Student

Text:

"Your physical CPNK ID connects to your digital profile."

QR must contain ONLY the profile URL.

================================================

BENEFITS

================================================

Section:

"Your CPNK Benefits"

Headline:

"Being a CPNK student has its perks."

Categories:

Food

Fashion

Stationery

Lifestyle

Shopping

Show:

"10+ Partner Benefits"

Use DEMO partners only.

Never invent real partnerships.

================================================

QUESTION BANK

================================================

Section:

"Your Question Bank"

Headline:

"Practice smarter."

Show:

Class 9

Class 10

Class 11

Class 12

Each can have:

Subject

Chapter-wise practice

Open Question Bank

Use demo resources/placeholders where necessary.

================================================

MEMORY BOOK

================================================

Section:

"CPNK Memory Book"

Headline:

"Marks will change.

Memories shouldn't."

Show:

Classroom Moments

Friends

Achievements

Special Moments

CPNK Memories

Include demo memory cards.

Button:

"Add a Memory"

For now it can display a polished coming-soon/demo interaction.

================================================

ADMIN DASHBOARD

================================================

Create:

/admin

Title:

CPNK 360°

ADMIN CONSOLE

Subtitle:

"Manage your student experience."

Dashboard statistics:

Total Students

Active Profiles

Classes

Academic Session

Navigation:

Students

Performance

Achievements

Benefits

Question Bank

Memory Book

QR Codes

Settings

================================================

STUDENT MANAGEMENT

================================================

Admin must allow:

Add student

Edit student

Delete student

Search student

View profile

Student information:

Name

Student ID

Class

Batch

Session

Attendance

Average

Highest

Improvement

Tests

Achievements

Teacher Note

Make the Add Student form simple and organised.

================================================

QR GENERATOR

================================================

Admin must have a QR generator.

Allow:

Single student

Multiple students

All students

Show:

Student ID

Profile URL

QR preview

Download PNG

QR payload must contain ONLY the profile URL.

================================================

DEMO DATA

================================================

Create five fictional demo students:

CPNK001

CPNK002

CPNK003

CPNK004

CPNK005

Use realistic fictional information.

Clearly label demo information as DEMO where appropriate.

Do not use real student data.

================================================

MOBILE

================================================

This is extremely important.

Students and parents will primarily open profiles from their phones.

Optimise for:

360px

390px

430px

Also:

768px

1440px

No horizontal scrolling.

No broken layouts.

No tiny text.

No overflowing buttons.

The mobile experience should feel like a premium app.

================================================

ERROR PAGE

================================================

For an invalid student ID show:

CPNK DIGITAL ID

Profile unavailable

"We couldn't find a CPNK profile for this ID."

Buttons:

Back to CPNK

Try Again

================================================

EMPTY STATES

================================================

Create polished empty states.

Examples:

"No achievements yet."

"Your next recognition could appear here."

"No memories yet."

"Your CPNK story starts here."

"No question bank added yet."

"Resources will appear here."

================================================

SECURITY

================================================

This is a demo.

Do not claim Local Storage is secure.

Before real student academic information is added,

the application must eventually use:

authenticated admin access

secure database

appropriate privacy controls

Structure the application so a secure backend such as Supabase can be added.

Do not expose private student data publicly in the final production version.

================================================

FINAL QUALITY

================================================

The result must look like a finished premium product, NOT a prototype.

Test:

Student profile

Admin

Add student

Edit student

Delete student

Search

QR generator

Invalid student

Mobile

Desktop

No console errors.

No broken links.

No horizontal overflow.

Do not give me only suggestions.

BUILD THE WEBSITE.

When finished, tell me:

1. What was created

2. How I open the website

3. How I add a student

4. How I generate a student's QR

5. What still requires a secure backend before using real student data

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://cpnk-360-identity.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/071a3103-f39c-4318-9a62-209ad4b8eeb9).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
