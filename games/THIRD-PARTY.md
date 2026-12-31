# What the games use from other people

Checked on 31 December 2026. Everything in the games that is not listed here
(pictures, 3D models, characters, music and sound effects, covers and trailers)
is made by puruworld.com itself, in code, and is ours to use commercially.

## Code libraries (loaded from a CDN, never changed)

| Library | Version | Used in | Licence |
|---|---|---|---|
| three.js (with its EffectComposer, bloom, Water and BufferGeometryUtils add-ons) | 0.128.0 | Chamki Gola, Siren Saathi, Qila Kavach, Jhanda Jeet | MIT |
| Phaser | 3.60.0 | Orbit Drop | MIT |
| PeerJS | 1.5.2 / 1.5.4 | Orbit Drop, Jugnu Jodi | MIT |
| MQTT.js | 5.17.0 | Jugnu Jodi | MIT |

The MIT licence allows commercial use. Each minified file keeps its own licence
notice at the top, which is the attribution the licence asks for.

## Fonts (Google Fonts)

| Font | Licence |
|---|---|
| Baloo 2, Outfit, Inter, Chakra Petch, Roboto | SIL Open Font License 1.1 |
| Material Icons | Apache License 2.0 |

Both licences allow commercial use.

## Online services (not assets)

Jugnu Jodi's online two-device mode connects players through free public
services: the PeerJS cloud server, Google's public STUN server, and the public
test MQTT brokers at broker.emqx.io, broker.hivemq.com and mqtt.eclipseprojects.io.
These are services, not files we ship. Their owners describe the public MQTT
brokers as meant for testing rather than production, with no promise they stay
up. Playing both fireflies on one device needs none of them.
