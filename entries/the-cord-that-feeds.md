---
title: The Cord That Feeds Is the Cord That Binds
section: art
year: 2026
medium: Installation: scaffolding, woven Cat5e cable, kinetic cord (thermoplastic, silicone, Kevlar, stepper motors, ESP32)
tags: installation, kinetic, protocol, research, textile, esp32
meta:
  - Context: MA thesis, Digital Media, HfK Bremen
  - Supervision: Andrea Sick (theory), Ralf Baecker (practice)
links:
  - Documentation booklet (EPUB): docs/the-cord-that-feeds.epub
  - Source code: https://…
---

![](images/cord/1Z7A5375.jpg)

*The Cord That Feeds Is the Cord That Binds* is an installation and research project about how digital infrastructures turn trust into dependence. Like an umbilical cord, the systems that sustain everyday life (health records, taxes, transport, education) are also the ones that bind us to them.

The work makes two claims. First, when plurality disappears, when there is no longer a choice between providers or a working analogue alternative, *voluntary* trust becomes *mandatory* trust: structural dependence. Second, any architecture of dependency should contain the means of its own ending. A cord that feeds must also be one that can be cut.

The installation is a three-sided scaffolding enclosure. Network cable (Cat5e) is woven into its two side panels and densely into the back. At its centre hangs a kinetic cord made of thermoplastic and silicone tubing, moved by Kevlar tendons and three stepper motors controlled by an ESP32. At the top it branches into three open vessels.

The project draws on Annette Baier and Niklas Luhmann on trust, Alexander Galloway and Eugene Thacker on protocol, James C. Scott on legibility, and Donna Haraway and Trinh T. Minh-ha.

## From screen to body

The project began as *Exit Protocol*, a net.art prototype on surveillance capitalism and protocol theory. Early research was forensic: network packet captures traced a single device reaching 78 destinations, owned by 16 corporations across 10 jurisdictions, within 120 seconds. Self-written tools (*dependency_audit*, *digital_anatomy*) and a thermal printer issuing a *Daily Receipt* of data flows turned these traces into objects.

Alongside, a catalogue of "sealed exits" documented around twenty places in Bremen's daily life where the analogue alternative has quietly closed: the electronic patient record, e-prescriptions, ELSTER, the Deutschlandticket, the Bürgeramt and university infrastructure. The marketing of infant formula served as a historical precedent: a five-stage mechanism by which a dependency is first offered, then made normal, then made unavoidable.

![](images/cord/1Z7A5367.jpg) ![](images/cord/1Z7A5389.jpg)

## Building the cord

The argument then moved from the screen into material. The cord was prototyped in thermoplastic (PCL), silicone tubing and Kevlar tendons. Polymer-clay vertebrae were tried and discarded. Its movement was developed with NEMA 17 steppers and TMC2209 drivers, alongside ESP32 experiments in scanning Wi-Fi probe requests. The cable panels were woven by hand, close to macramé, and the scaffolding was sourced second-hand.



![](images/cord/1Z7A5369.jpg) ![](images/cord/IMG_9339.jpg)

## Presentation

The installation was presented at the MA colloquium at HfK Bremen and has since been dismantled. The kinetic cord was not operational during the presentation, so it will be documented here through prototypes, process footage and diagrams soon.

![](images/cord/colloquium.jpg){wide}

<p><a href="docs/the-cord-that-feeds.epub" download>Download the documentation booklet (EPUB)</a></p>