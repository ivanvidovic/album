# Components

This private test build includes original Studio code, album-specific assets and third-party components. The component licenses apply to their respective files. Artwork rights remain with the original owners.

- Fonts include individual SIL Open Font License notices in assets/fonts.
- Night Bloom is an original demo instrumental created with Sound. Its lyric cues are original demonstration text.
- [fflate 0.8.2](https://github.com/101arrowz/fflate) and [mp4-muxer 5.2.2](https://github.com/Vanilagy/mp4-muxer) handle file packaging.
- [PDF.js 4.10.38](https://github.com/mozilla/pdf.js) reads selectable text.
- [Transformers.js 2.17.2](https://github.com/huggingface/transformers.js), [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) and the quantized English [Whisper Tiny](https://huggingface.co/Xenova/whisper-tiny.en) model run the local speech pass.
- The native launchers are built from local/studio.go with the Go standard library. To rebuild for the current platform, use `go build -trimpath -o studio local/studio.go` and place the executable under local. Launchers rely on the directory structure in the ZIP.
- The local encoder is a separate program invoked through the command line. The Windows executable is the unmodified ffmpeg-win-x86_64-v7.1.exe from the [imageio-ffmpeg 0.6.0 Windows wheel](https://pypi.org/project/imageio-ffmpeg/0.6.0/#files), renamed ffmpeg.exe. FFmpeg includes third-party codecs. See GPLv3.txt, [FFmpeg 7.1 source](https://ffmpeg.org/releases/ffmpeg-7.1.tar.xz) and [the distributor's source and build information](https://github.com/imageio/imageio-ffmpeg/tree/v0.6.0). Use `local\ffmpeg.exe -version` to inspect its configuration. This binary is excluded from the static site by .gitignore.
