from pathlib import Path

from PIL import Image


SOURCE_DIR = Path(__file__).parent / "images"
OUTPUT_DIR = Path(__file__).parent / "images_webp"
MAX_WIDTH = 1920
QUALITY = 82


def output_name(filename: str) -> str:
    return filename.replace("(", "").replace(")", "").replace(" ", "-")


def main() -> None:
    OUTPUT_DIR.mkdir(exist_ok=True)
    images = sorted(
        (path for path in SOURCE_DIR.iterdir() if path.is_file() and path.suffix.lower() == ".jpg"),
        key=lambda path: path.name.lower(),
    )

    for source in images:
        destination = OUTPUT_DIR / f"{output_name(source.stem)}.webp"
        with Image.open(source) as image:
            if image.width > MAX_WIDTH:
                height = round(image.height * MAX_WIDTH / image.width)
                image = image.resize((MAX_WIDTH, height), Image.Resampling.LANCZOS)

            mode = "RGBA" if "A" in image.getbands() or "transparency" in image.info else "RGB"
            image.convert(mode).save(destination, "WEBP", quality=QUALITY)

    print(f"{len(images)} images converties dans {OUTPUT_DIR}")


if __name__ == "__main__":
    main()
