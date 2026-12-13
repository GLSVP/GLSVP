import re
import subprocess
from pathlib import Path

try:
    import imageio_ffmpeg
except ImportError as error:
    raise SystemExit(
        "Dépendance manquante. Installez-la avec : "
        "python -m pip install imageio-ffmpeg"
    ) from error


ROOT = Path(__file__).resolve().parent
AUDIO_SOURCE = ROOT / "musiques"
AUDIO_OUTPUT = ROOT / "musiques_opt"
VIDEO_OUTPUT = ROOT / "videos_opt"
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


def output_name(source):
    cleaned_stem = re.sub(r"\s+", "_", source.stem.strip())
    return f"{cleaned_stem}{source.suffix}"


def encode_batch(sources, output_dir, build_command):
    output_dir.mkdir(parents=True, exist_ok=True)
    planned = [(source, output_dir / output_name(source)) for source in sources]
    output_paths = [output for _, output in planned]
    if len(set(output_paths)) != len(output_paths):
        raise ValueError(f"Collision de noms dans {output_dir}")

    for source, output in planned:
        command = build_command(source, output)
        subprocess.run(command, check=True)
        print(f"{source.name} -> {output.relative_to(ROOT)}")

    return planned


def main():
    if not AUDIO_SOURCE.is_dir():
        raise FileNotFoundError(f"Dossier audio introuvable : {AUDIO_SOURCE}")

    audio_sources = sorted(
        path for path in AUDIO_SOURCE.glob("*") if path.is_file() and path.suffix.lower() == ".mp3"
    )
    video_sources = sorted(
        path for path in ROOT.glob("*.mp4") if path.is_file()
    )

    audio_outputs = encode_batch(
        audio_sources,
        AUDIO_OUTPUT,
        lambda source, output: [
            FFMPEG,
            "-y",
            "-i",
            str(source),
            "-vn",
            "-codec:a",
            "libmp3lame",
            "-b:a",
            "128k",
            "-ac",
            "2",
            str(output),
        ],
    )
    video_outputs = encode_batch(
        video_sources,
        VIDEO_OUTPUT,
        lambda source, output: [
            FFMPEG,
            "-y",
            "-i",
            str(source),
            "-map",
            "0:v:0",
            "-an",
            "-vf",
            "scale=w='min(1280,iw)':h=-2",
            "-c:v",
            "libx264",
            "-crf",
            "26",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            str(output),
        ],
    )

    pairs = audio_outputs + video_outputs
    original_bytes = sum(source.stat().st_size for source, _ in pairs)
    optimized_bytes = sum(output.stat().st_size for _, output in pairs)
    saved_bytes = original_bytes - optimized_bytes
    print(
        f"Poids total : {original_bytes / 1_000_000:.2f} Mo -> "
        f"{optimized_bytes / 1_000_000:.2f} Mo"
    )
    print(f"Gain total : {saved_bytes / 1_000_000:.2f} Mo")


if __name__ == "__main__":
    main()
