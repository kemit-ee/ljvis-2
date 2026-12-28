"""Console status lines. Only counts, table and step names: never source values."""
import sys
import threading
import time

QUIET_SECONDS = 30
TOTAL = 9
_started = _last = time.monotonic()
_current = ''
_lock = threading.Lock()


def _print(message):
    global _last
    _last = time.monotonic()
    minutes, seconds = divmod(int(_last - _started), 60)
    print(f'[migration] {time.strftime("%H:%M:%S")} (+{minutes:02d}:{seconds:02d}) {message}', flush=True)


def say(message):
    with _lock:
        _print(message)


def stage(number, title):
    global _current
    with _lock:
        _current = f'[{number}/{TOTAL}] {title}'
        _print(_current)


def _heartbeat():
    while True:
        time.sleep(1)
        with _lock:
            if _current and time.monotonic() - _last >= QUIET_SECONDS:
                _print(f'... töötab endiselt: {_current}')


def start():
    global _started
    _started = time.monotonic()
    threading.Thread(target=_heartbeat, daemon=True).start()


def stop():
    global _current
    with _lock:
        _current = ''


def every(items, label, seconds=5):
    """Iterate a sized collection, reporting the position while it takes long."""
    total, last = len(items), time.monotonic()
    for index, item in enumerate(items, 1):
        yield item
        if time.monotonic() - last >= seconds:
            last = time.monotonic()
            say(f'    {label}: {index}/{total} ({100 * index // total}%)')


class Throttle:
    """For child processes: at most one status line per interval."""

    def __init__(self, seconds=5):
        self.seconds, self.last = seconds, time.monotonic()

    def __call__(self, message):
        if time.monotonic() - self.last >= self.seconds:
            self.last = time.monotonic()
            report(message)


def report(message):
    """A child process status line; migrate.py shows it with its own clock."""
    print(f'PROGRESS {message}', file=sys.stdout, flush=True)
