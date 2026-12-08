// Shared with the Node validator/integration tests. Fresh globals for every case.
export const executePython = `
import json as _json
import io as _io
import contextlib as _contextlib
class _CappedStream(_io.TextIOBase):
    def write(self, value):
        return len(value)
_scope = {}
try:
    with _contextlib.redirect_stdout(_CappedStream()), _contextlib.redirect_stderr(_CappedStream()):
        exec(_source, _scope)
        _output = _scope[_entry](*_json.loads(_args))
        _encoder = _json.JSONEncoder(allow_nan=False)
        _parts = []
        _size = 0
        for _part in _encoder.iterencode(_output):
            _size += len(_part)
            if _size > 10000:
                raise ValueError('Output exceeds 10,000 characters')
            _parts.append(_part)
        _result = _json.dumps({'ok': True, 'output': _json.loads(''.join(_parts))})
except BaseException as _error:
    _result = _json.dumps({'ok': False, 'error': (type(_error).__name__ + ': ' + str(_error))[:1000]})
_result
`;
