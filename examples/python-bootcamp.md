---
title: Python Foundations Bootcamp
code: PY-01
term: Winter 2028 cohort
institution: Northgate Code Workshop
theme: terminal
paper: a4
start: 2028-02-07
instructor:
  name: Tamsin Reyes
  role: Lead instructor
  email: treyes@example.com
  office: Lab 2, Northgate
  hours: Daily, 16:30 to 17:30
meets: Monday to Friday, 09:30 to 16:00, Lab 2
credits: 8 weeks, full time
prerequisites: Comfort with a command line
description: |
  Eight weeks to write Python you can ship. Each week has one theme, one project and one code review. You write code every day and read other people's code every week.

  We use `python3`, `pytest` and `git` from day one. By week eight you will have built and demoed a small command-line app of your own.
outcomes:
  - Write small, tested Python programs with functions and classes.
  - Use `git` and pull requests for your daily work.
  - Read a stack trace and fix the bug it points to.
  - Call a web API and store the result in a file or a database.
  - Review a teammate's code kindly and clearly.
materials:
  - A laptop with Python 3.12 or newer
  - A free account on a code host for your repositories
  - Headphones for pair sessions
schedule:
  - topic: Setup, the shell and first scripts
    readings: [Python tutorial ch. 1 to 3]
    due: [{item: Project 1 · Hello CLI, date: 2028-02-11}]
  - topic: Functions, scope and `pytest`
    readings: [Python tutorial ch. 4]
    due: [{item: Project 2 · Unit converter, date: 2028-02-18}]
  - topic: Lists, dicts and iteration
    readings: [Python tutorial ch. 5]
    due: [{item: Project 3 · Word counter, date: 2028-02-25}]
  - topic: Files, errors and the standard library
    readings: [Python tutorial ch. 7 and 8]
    due: [{item: Project 4 · Log parser, date: 2028-03-03}]
  - topic: Classes and small designs
    readings: [Python tutorial ch. 9]
    due: [{item: Project 5 · Inventory, date: 2028-03-10}]
  - topic: HTTP, JSON and APIs
    readings: [Workshop handout on calling an API]
    due: [{item: Project 6 · Weather tool, date: 2028-03-17}]
  - topic: Databases with `sqlite3`
    readings: [Workshop handout on SQL in an hour]
    due: [{item: Capstone proposal, date: 2028-03-24, key: true}]
  - topic: Capstone week and demo day
    due: [{item: Capstone demo, date: 2028-03-31, key: true}]
grading:
  - name: Weekly projects
    weight: 40
    detail: Six projects, tests included
  - name: Code reviews
    weight: 15
  - name: Capstone
    weight: 30
  - name: Daily check-ins
    weight: 15
policies:
  - title: Pairing
    text: We pair on Wednesdays and Fridays. Swap the keyboard every 15 minutes. Say your thinking out loud.
  - title: Using AI tools
    text: You may ask an assistant to explain an error. Write your own project code. If you paste code from any source, link it in a comment.
  - title: Late projects
    text: Hand in on time for full marks. A project that is one day late keeps 80 percent. After that, bring it to the next code review.
  - title: Conduct
    text: Be kind in code review. Critique the code and never the person. Our code of conduct is on the wall and on the course page.
---
