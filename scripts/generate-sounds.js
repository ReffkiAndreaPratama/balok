// Generates the game's sound effects as 44.1kHz mono 16-bit WAV files.
// Everything is synthesized here, so the sounds are original and license-free.
// Run: node scripts/generate-sounds.js
const fs = require("fs");
const path = require("path");

const SAMPLE_RATE = 44100;
const OUT_DIR = path.join(__dirname, "..", "assets", "sounds");

function writeWav(file, samples) {
	const numSamples = samples.length;
	const buffer = Buffer.alloc(44 + numSamples * 2);
	buffer.write("RIFF", 0);
	buffer.writeUInt32LE(36 + numSamples * 2, 4);
	buffer.write("WAVE", 8);
	buffer.write("fmt ", 12);
	buffer.writeUInt32LE(16, 16);
	buffer.writeUInt16LE(1, 20); // PCM
	buffer.writeUInt16LE(1, 22); // mono
	buffer.writeUInt32LE(SAMPLE_RATE, 24);
	buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
	buffer.writeUInt16LE(2, 32);
	buffer.writeUInt16LE(16, 34);
	buffer.write("data", 36);
	buffer.writeUInt32LE(numSamples * 2, 40);
	for (let i = 0; i < numSamples; i++) {
		const s = Math.max(-1, Math.min(1, samples[i]));
		buffer.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
	}
	fs.writeFileSync(file, buffer);
	console.log("wrote", path.relative(process.cwd(), file), `${Math.round(buffer.length / 1024)} KB`);
}

function make(duration, fn) {
	const n = Math.floor(SAMPLE_RATE * duration);
	const out = new Float32Array(n);
	for (let i = 0; i < n; i++) out[i] = fn(i / SAMPLE_RATE, i, n);
	return out;
}

const sine = (t, f) => Math.sin(2 * Math.PI * f * t);
const square = (t, f) => Math.sign(Math.sin(2 * Math.PI * f * t));
const noise = () => Math.random() * 2 - 1;
const env = (t, dur, attack = 0.004, power = 2) => {
	const a = Math.min(1, t / attack);
	const d = Math.max(0, 1 - t / dur);
	return a * Math.pow(d, power);
};

fs.mkdirSync(OUT_DIR, { recursive: true });

// UI click - short high blip
writeWav(
	path.join(OUT_DIR, "click.wav"),
	make(0.05, (t) => 0.3 * square(t, 950) * env(t, 0.05, 0.001, 3)),
);

// Piece placed - low thud with a tiny click
writeWav(
	path.join(OUT_DIR, "place.wav"),
	make(0.12, (t) => {
		const f = 220 - 140 * (t / 0.12);
		return (
			0.45 * sine(t, f) * env(t, 0.12, 0.002, 2.2) +
			0.12 * noise() * env(t, 0.025, 0.001, 5)
		);
	}),
);

// Line cleared - rising three note arpeggio
writeWav(
	path.join(OUT_DIR, "clear.wav"),
	make(0.26, (t) => {
		const notes = [659.25, 830.61, 987.77];
		const idx = Math.min(notes.length - 1, Math.floor(t / 0.08));
		const local = t - idx * 0.08;
		const f = notes[idx];
		return (
			0.22 * square(t, f) * env(local, 0.09, 0.003, 2) +
			0.12 * sine(t, f * 2) * env(local, 0.09, 0.003, 3)
		);
	}),
);

// Bomb - noise burst over a falling rumble
writeWav(
	path.join(OUT_DIR, "bomb.wav"),
	make(0.55, (t) => {
		const rumble = sine(t, 95 - 65 * Math.min(1, t / 0.55));
		const burst = noise() * Math.exp(-t * 9);
		return 0.55 * burst + 0.5 * rumble * Math.exp(-t * 5);
	}),
);

// Game over - descending four note jingle
writeWav(
	path.join(OUT_DIR, "gameover.wav"),
	make(0.72, (t) => {
		const notes = [392, 329.63, 261.63, 196];
		const step = 0.16;
		const idx = Math.min(notes.length - 1, Math.floor(t / step));
		const local = t - idx * step;
		return 0.3 * square(t, notes[idx]) * env(local, step + 0.02, 0.004, 2);
	}),
);
