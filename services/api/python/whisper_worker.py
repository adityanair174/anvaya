"""Optional faster-whisper adapter for the Anvaya POC.

Install separately when real local transcription is required:
    python -m pip install faster-whisper
"""

from __future__ import annotations

import argparse
import json


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--audio", required=True)
    parser.add_argument("--model", default="small")
    parser.add_argument("--language")
    args = parser.parse_args()

    try:
        from faster_whisper import WhisperModel
    except ImportError as exc:
        raise SystemExit(
            "faster-whisper is not installed. Run: python -m pip install faster-whisper"
        ) from exc

    model = WhisperModel(args.model, device="auto", compute_type="default")
    segments, info = model.transcribe(
        args.audio,
        language=args.language,
        vad_filter=True,
        word_timestamps=False,
    )
    result_segments = []
    transcript_parts = []
    for segment in segments:
        text = segment.text.strip()
        transcript_parts.append(text)
        result_segments.append(
            {
                "text": text,
                "startMs": round(segment.start * 1000),
                "endMs": round(segment.end * 1000),
                "confidence": round(max(0.0, min(1.0, 1.0 - segment.no_speech_prob)), 4),
            }
        )

    print(
        json.dumps(
            {
                "transcript": " ".join(transcript_parts),
                "detectedLanguage": info.language,
                "languageProbability": info.language_probability,
                "segments": result_segments,
            },
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()

