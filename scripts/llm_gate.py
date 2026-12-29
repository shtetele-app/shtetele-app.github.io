"""Keeps our free OpenRouter calls inside the 50-a-day free limit (resets 00:00 UTC).
due(key, minutes) is True at most once per `minutes` for each job; the last try time
is kept in data/llm_state.json (committed by the data workflow)."""
import json, time, datetime

PATH = 'data/llm_state.json'


def due(key, minutes, quiet_utc=()):
    now = time.time()
    if datetime.datetime.fromtimestamp(now, datetime.timezone.utc).hour in quiet_utc:
        return False
    try:
        state = json.load(open(PATH))
    except Exception:
        state = {}
    if now - state.get(key, 0) < minutes * 60 - 300:  # 5 min slack for late runs
        print('llm_gate: %s not due' % key)
        return False
    state[key] = int(now)
    json.dump(state, open(PATH, 'w'))
    return True
