---
title: "Design Bytes Writer: One editor, four homes"
summary: "Creating a native Markdown-based writing studio app for Mac, iPad, and iOS"
category: Creative Side Projects
role: "Designer and creator"
company: "Design Bytes Media"
year: 2026
order: -1
thumbnail: /assets/images/work/db-writer.png
thumbnail_fit: contain
hero_image: /assets/images/work/db-writer.png
hero_image_alt: "Design Bytes Writer in dark mode on a MacBook and an iPhone, showing the home screen with weekly writing stats, an activity heatmap and recent articles and bytes."
tags:
  - Design
  - Development
  - Native App
---

## The problem

Every writing app I tried did part of what I wanted in a writing studio. None of them worked the way I work.

My process isn't complicated, but it's specific. A piece starts as a pile of links and quotes. That pile turns into an outline, the outline turns into a draft, and the draft gets polished and published, sometimes to more than one place. Most tools are built for one of those stages and are fine with the others. I wanted one place that carried a piece all the way through.

So I built it. Design Bytes Writer has exactly one user (me), and that's fine. I wrote about why in [The Age of Bespoke Software](https://design-bytes.com/the-age-of-bespoke-software/). This page is about how.

## Version one: the web

It started as a web app: a small Node server and an editor in plain HTML, CSS and JavaScript. That was deliberate. The web is where I'm most comfortable, and modern CSS (custom properties, container queries, `:has()`, cascade layers) covers most of what I once needed a framework for.

It worked well, at my desk. But writing doesn't only happen at a desk, and two requirements kept coming up: I wanted it on my Mac, iPad and iPhone with my work synced between them, and I wanted to write without a connection.

That meant a native Mac app and iOS app. And I'm not a native app developer.

## The decision that shaped everything

The obvious move was a rewrite: rebuild the editor in SwiftUI, keep it in sync with the web version by hand, and maintain two apps forever.

I didn't want two apps. I wanted one editor that could live in several homes.

So the native app is a shell. It runs the same web editor inside a WebKit view, and Swift handles everything the editor can't do from inside a browser. The connection between them is a **bridge**: 14 calls that cover everything the editor needs from outside itself. Those are files, images, link details, Claude, and publishing.

<figure class="case-study-figure">
  <img src="/assets/images/work/bridge-diagram.png" width="1600" height="1120" loading="lazy" alt="Architecture diagram. At the top, one editor: the DB Writer editor, built in HTML, CSS and JavaScript, which moves a piece from sources to outline to draft to publish and doesn't know where it's running. In the middle, the contract: the bridge, 14 calls covering files, images, link details, Claude and publishing. At the bottom, four homes. Web: a Node server answers the calls over HTTP, with files on disk, publishing with git and the API key in a .env file. Mac: Swift answers the calls from a WebKit view, with a writing folder, publishing with git and the API key in the Keychain. iPhone and iPad: the same Swift code built for iOS, with an iCloud Drive folder, working offline, drafting there and publishing on the Mac. The Mac and iOS apps share their Swift code." />
  <figcaption>One editor, one contract, four homes.</figcaption>
</figure>

The editor doesn't know where it's running. On the web, the bridge talks to the Node server. In the app, a native version of the same file hands each call to Swift, which follows the same rules: version checks on files, the same data formats, the same publishing flow.

If you work on design systems, this will sound familiar. The bridge is a contract, like a token set or a component API. Hold the contract steady and everything on either side can change. A new feature goes into the editor once and shows up on the web, the Mac, the iPad and the iPhone.

## Five weeks, in commits

The repo tells the story better than I can remember it.

**October 21–26: the Mac.** The first real commit put the editor in a WebKit view with the whole bridge written in Swift. Tests came with it, including ones that drive the actual editor through the bridge in WebKit. The next day it could publish to peterkaizer.com: the app writes the post, then commits and pushes only that file with git. Then came everything that makes it feel like a Mac app and not a web page in a window: a window title that follows the piece I'm working on, real Find and Print menus, my Anthropic key kept in the Keychain, and signing so it runs like any other app.

**October 27–30: iPhone and iPad.** One app for both, built from the same shared code. The writing folder lives in iCloud Drive. The iPad picked up the Mac's keyboard commands. Both apps got the Design Bytes icon. One tradeoff: git only exists on the Mac, so publishing to my site stays there. That's fine. I draft everywhere and publish from my desk.

**November: proving the bet.** Prompts, and then "bytes", the short pieces Design Bytes is named for, went into the editor and showed up on every platform. That was when I knew the architecture held up. Nothing was ported, because there was nothing to port.

<figure class="case-study-figure">
  <img src="/assets/images/work/commit-timeline.png" width="1600" height="540" loading="lazy" alt="Timeline of 16 commits from October 21 to November 23, 2026. Mac work runs October 21 to 26, iPhone and iPad work October 27 to 30, then features added once and shipped everywhere through November. Commits by day: two on October 21 (Mac prototype), one each on October 22 (publishing) and 23, three on October 25 (em dash fix), two on the 26th, three on the 27th (iCloud Drive), one each on the 28th, the 30th and November 1 (prompts), then a three-week gap before one on November 23 (bytes)." />
  <figcaption>16 commits, October 21 – November 23, 2026.</figcaption>
</figure>

## The details only a user catches

Claude was my coding partner from the first commit to the last, and nearly every commit is co-authored. It wrote most of the Swift. It did not know when the app was right.

Two examples.

**The em dash that broke everything.** My posts start with front matter fenced by `---`. On the Mac, the system's "smart punctuation" was quietly active inside the web view, so typing three hyphens produced an em dash, and the front matter broke. Nothing in the code looked wrong. It only showed up while I was actually writing. The fix was to turn off dash and quote substitution, text replacement and autocorrect, as a browser does, while keeping spell-check. A test now types dashes and quotes into the real editor so it can't come back.

**The files that weren't there.** On iPhone and iPad, iCloud doesn't always download your files. Sometimes it leaves a hidden placeholder that stands in for the real document. An app that doesn't know this lists files that won't open, or worse, saves a new file over a placeholder's name. The app now downloads stand-ins before reading them, never reuses their names, coordinates every read and write with iCloud, and checks for changes made on other devices when you come back to it.

Neither of these is a hard problem once you can see it. Seeing it is the job. AI is confident whether it's right or wrong. Knowing what "done" looks like is still my job.

## How the work actually split

Roughly:

- **I decided** the architecture, the bridge as the contract, what each platform needed and what it could skip, and when something was finished.
- **Claude wrote** most of the Swift, the build and signing scripts, and the iCloud handling, and explained the Apple platform conventions I didn't know.
- **We both** wrote tests, and the tests that mattered most drive the real editor rather than checking code in isolation. That's how I verify work in a language I don't write fluently: I check what it does, not just how it looks.

The working environment counted too. A build script makes a signed app in one command. A small hook posts every commit to the project's Basecamp, so I can see progress at a glance. That isn't glamorous, but it lowered the cost of each change enough that five weeks was possible.

## Where it stands

One editor, four homes: the web, Mac, iPad and iPhone, online or off. About 2,200 lines of Swift, tests included, sit around an editor I already had.

It's private for now. The README has a third step I haven't started: a general version with a different name for other people, publishing through web APIs instead of my own git setup. If it happens, the bridge is what makes it possible. The working name for this new general version app is Rucksack, but that is a story for another time.

A few years ago this project would have stopped at "I'm not a native developer." Now the limit isn't what I can build. It's whether I think it’s a usable and good idea and if I can tell when it's right.

