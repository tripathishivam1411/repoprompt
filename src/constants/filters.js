export const DIRS = new Set([
  '.git', '.github', 'node_modules', 'vendor', 'third_party',
  '.venv', 'venv', 'env', 'dist', 'build', 'out', 'target',
  '.next', 'coverage', '__pycache__', '.idea', '.vscode'
]);

export const LOCKS = new Set([
  'package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'Cargo.lock',
  'go.sum', 'composer.lock', 'Gemfile.lock', '.DS_Store'
]);

export const BIN = new Set(
  'png jpg jpeg gif webp bmp ico svg avif tiff psd mp3 mp4 mov avi mkv wav ogg flac webm pdf zip tar gz tgz bz2 7z rar jar war exe dll so dylib bin o a class pyc pyo wasm ttf otf woff woff2 eot map db sqlite sqlite3 parquet npy pkl onnx pt h5 lock'.split(' ')
);

export const WINDOWS = [
  ['128k', 128000],
  ['200k', 200000],
  ['1M', 1000000]
];