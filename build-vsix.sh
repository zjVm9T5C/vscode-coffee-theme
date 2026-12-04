#!/usr/bin/env bash
# build-vsix.sh — stage and package the local Coffee Light VSIX.
#
# Explicit allow-list only. No npm install, no network, no local state.
set -euo pipefail

SRC_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BUILD_DIR="$SRC_DIR/build"
STAGE="$BUILD_DIR/extension"

VERSION="$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["version"])' "$SRC_DIR/package.json")"
PUBLISHER="${PUBLISHER:-local}"
VSIX_NAME="${VSIX_NAME:-${PUBLISHER}.coffee-light-theme-${VERSION}.vsix}"
OUT="$SRC_DIR/$VSIX_NAME"

for required in extension.js package.json README.md LICENSE CHANGELOG.md themes/coffee-light-color-theme.json themes/battle-pass-color-theme.json; do
    [ -f "$SRC_DIR/$required" ] || { echo "missing required file: $required" >&2; exit 1; }
done

rm -rf "$STAGE"
mkdir -p "$STAGE/themes"

cp "$SRC_DIR/extension.js" \
   "$SRC_DIR/package.json" \
   "$SRC_DIR/README.md" \
   "$SRC_DIR/LICENSE" \
   "$SRC_DIR/CHANGELOG.md" \
   "$STAGE/"
cp "$SRC_DIR/themes/coffee-light-color-theme.json" \
   "$SRC_DIR/themes/battle-pass-color-theme.json" \
   "$STAGE/themes/"
find "$STAGE" -type f -exec chmod 0644 {} +

cat > "$BUILD_DIR/[Content_Types].xml" <<'XML'
<?xml version="1.0" encoding="utf-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="js" ContentType="application/javascript" />
  <Default Extension="json" ContentType="application/json" />
  <Default Extension="md" ContentType="text/markdown" />
  <Default Extension="vsixmanifest" ContentType="text/xml" />
  <Default Extension="xml" ContentType="application/xml" />
  <Override PartName="/extension.vsixmanifest" ContentType="application/xml" />
</Types>
XML

cat > "$BUILD_DIR/extension.vsixmanifest" <<XML
<?xml version="1.0" encoding="utf-8"?>
<PackageManifest Version="2.0.0" xmlns="http://schemas.microsoft.com/developer/vsx-schema/2011" xmlns:d="http://schemas.microsoft.com/developer/vsx-schema-design/2011">
  <Metadata>
    <Identity Language="en-US" Id="coffee-light-theme" Version="${VERSION}" Publisher="${PUBLISHER}" />
    <DisplayName>Coffee Light / Battle Pass</DisplayName>
    <Description xml:space="preserve">Two offline themes plus unlimited Battle Pass level progression with cosmetic XP tracking.</Description>
    <Tags>coffee, light, theme, cappuccino, battle pass, neon, arcade, progression</Tags>
    <Categories>Themes</Categories>
    <GalleryBannerTheme>light</GalleryBannerTheme>
    <License>LICENSE</License>
  </Metadata>
  <Installation>
    <InstallationTarget Id="Microsoft.VisualStudio.Code" />
  </Installation>
  <Dependencies />
  <Assets>
    <Asset Type="Microsoft.VisualStudio.Code.Manifest" Path="extension/package.json" Addressable="true" />
    <Asset Type="Microsoft.VisualStudio.Services.Content.Details" Path="extension/README.md" Addressable="true" />
    <Asset Type="Microsoft.VisualStudio.Services.Content.License" Path="extension/LICENSE" Addressable="true" />
  </Assets>
</PackageManifest>
XML

chmod 0644 "$BUILD_DIR/[Content_Types].xml" "$BUILD_DIR/extension.vsixmanifest"
rm -f "$OUT" "$OUT.sha256"
(
    cd "$BUILD_DIR"
    zip -q -r -X "$OUT" '[Content_Types].xml' extension.vsixmanifest extension
)
(
    cd "$SRC_DIR"
    sha256sum "$VSIX_NAME" > "$VSIX_NAME.sha256"
)

echo "built: $OUT"
echo "sha256: $(awk '{print $1}' "$OUT.sha256")"
echo "verify: sha256sum -c $(basename "$OUT.sha256")"
