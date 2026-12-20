# Rama

## Generating JXLs
```sh
for f in img/screenshots/*.png; do magick "$f" "${f%.png}.jxl"; done
```