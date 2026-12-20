---
title: XFN Sketch
section: lab
year: 2025
medium: Python script, graph drawing
tags: decentralised networks, XFN, microformats, python
draft: yes
subtitle: Mapping friendship from the open web, 2003 style
date: September 2025
cover: images/xfn-workspace.jpg
media: wide
meta:
  - Tech: Python, requests, BeautifulSoup, networkx, matplotlib
  - Status: unfinished sketch
links:
  - XFN, the original standard: https://gmpg.org/xfn/intro
---

I recently came across XFN (XHTML Friends Network), a microformat from 2003 that let people describe relationships inside their own links: *rel="friend"*, *rel="colleague"*, *rel="met"*. No platform, no database, just a sentence written on your own website.

![Workspace, 5 September 2025: terminal, code and the resulting graph](images/xfnpy.jpg) ![](images/xfngraphex.jpg)

## What I tried

A small Python script that fetches a page, collects every link carrying a *rel* attribute, and draws the result as a directed graph. Each arrow is a link, and each label is the relationship the page claims.

## What came out

Mostly noise. The pages I tested use *nofollow*, a value introduced in 2005 against comment spam. It says "I don't vouch for this," which is almost the opposite of "friend." One hop deep, the graph is a star, not a network.

The web's vocabulary for relationships seems to have moved from *friend* to *I don't trust this*, and the diagram recorded that by accident.

## Next

- filter for genuine XFN values
- follow the links two or three hops out
- ask what a social graph owned by the people inside it could look like today