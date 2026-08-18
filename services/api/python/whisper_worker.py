"""Optional faster-whisper adapter for the Anvaya POC.

Install separately when real local transcription is required:
    python -m pip install faster-whisper
"""

from __future__ import annotations

import argparse
import json
import math
import sys


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--audio", required=True)
    parser.add_argument("--model", default="small")
    parser.add_argument("--language")
    parser.add_argument("--device", default="cpu")
    parser.add_argument("--compute-type", default="int8")
    parser.add_argument("--beam-size", type=int, default=5)
    parser.add_argument("--initial-prompt")
    args = parser.parse_args()

    try:
        from faster_whisper import WhisperModel
    except ImportError as exc:
        raise SystemExit(
            "faster-whisper is not installed. Run: python -m pip install faster-whisper"
        ) from exc

    try:
        model = WhisperModel(
            args.model,
            device=args.device,
            compute_type=args.compute_type,
        )
        segments, info = model.transcribe(
            args.audio,
            language=args.language,
            beam_size=args.beam_size,
            initial_prompt=args.initial_prompt,
            vad_filter=True,
            vad_parameters={"min_silence_duration_ms": 500},
            word_timestamps=False,
        )
    except Exception as exc:  # pragma: no cover - depends on model runtime
        print(f"Whisper transcription failed: {exc}", file=sys.stderr)
        raise SystemExit(1) from None
    result_segments = []
    transcript_parts = []
    for segment in segments:
        text = segment.text.strip()
        transcript_parts.append(text)
        confidence = math.exp(min(0.0, segment.avg_logprob))
        result_segments.append(
            {
                "text": text,
                "startMs": round(segment.start * 1000),
                "endMs": round(segment.end * 1000),
                "confidence": round(max(0.0, min(1.0, confidence)), 4),
            }
        )

    print(
        json.dumps(
            {
                "transcript": " ".join(transcript_parts),
                "detectedLanguage": info.language,
                "languageProbability": info.language_probability,
                "durationSeconds": info.duration,
                "segments": result_segments,
            },
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()
