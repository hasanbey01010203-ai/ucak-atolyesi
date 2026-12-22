# Bulut atlası: 8 kümülüs, 3B yoğunluk alanı içinde ışık yürütülür. Altı yönden aydınlık ayrı saklanır, oyun güneşe göre karıştırır.
# bulut-a = (sağdan, üstten, örtücülük)   bulut-b = (soldan, alttan, arkadan)
import numpy as np, os
from PIL import Image
from scipy.ndimage import uniform_filter
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'models'); N, NZ = 256, 128; rng = np.random.default_rng(11)
def up(a, shape):   # üç doğrusal büyütme
    for ax, n in enumerate(shape):
        m = a.shape[ax]; t = np.linspace(0, m - 1.001, n); i = t.astype(int); f = (t - i).astype('f4'); f = f * f * (3 - 2 * f); s = [1, 1, 1]; s[ax] = n; f = f.reshape(s); a = np.take(a, i, ax) * (1 - f) + np.take(a, i + 1, ax) * f
    return a
def fbm(c, o):
    r = np.zeros((N, N, NZ), 'f4'); w = 0
    for k in range(o):
        m = c * 2 ** k; q = up(rng.random((m + 1, m + 1, m // 2 + 2), 'f4'), (N, N, NZ)); g = 0.56 ** k; r += (1 - np.abs(q * 2 - 1)) * g; w += g
    return r / w
y, x, z = np.meshgrid(np.linspace(1, -1, N, dtype='f4'), np.linspace(-1, 1, N, dtype='f4'), np.linspace(-.5, .5, NZ, dtype='f4') * 1.5, indexing='ij')
A = np.zeros((N * 2, N * 4, 3), 'f4'); B = A.copy()
for v in range(8):
    S = np.full_like(x, -9.); n = 9 + v % 3 * 4; wd = [.62, .5, .66, .4, .6, .34, .64, .55][v]; tp = [.5, .8, .35, .9, .6, .7, .25, .65][v]
    for k in range(n):
        cx = rng.normal(0, wd * .45); cx = np.clip(cx, -wd, wd); q = 1 - abs(cx) / (wd + .2); h = -.5 + rng.random() * tp * q; R = (.16 + .2 * rng.random()) * (.65 + .5 * q); cz = rng.normal(0, .16)
        S = np.maximum(S, 1 - np.sqrt((x - cx) ** 2 + (y - h) ** 2 + (z - cz) ** 2) / R)
    n1, n2 = fbm(5, 6), fbm(3, 3); d = S * .8 + (n1 - .56) * 1.75 + (n2 - .5) * .5; base = np.clip((y + .62 + (n2 - .5) * .2) / .2, 0, 1); edge = np.clip((1 - np.maximum(np.abs(x), np.abs(y))) / .12, 0, 1)
    d = np.clip(d * 2.6, 0, 1) * base * edge; dx = 2 / N; sg = 19.
    def lit(ax, rev):
        q = np.flip(d, ax) if rev else d; c = np.cumsum(q, ax) - q * .5; c = np.flip(c, ax) if rev else c; t = c * dx * sg; return uniform_filter(.62 * np.exp(-t) + .38 * np.exp(-t * .16), 7)
    tau = np.cumsum(d, 2) * dx * sg * 1.5; tr = np.exp(-tau); a = 1 - np.exp(-d * dx * sg * 1.5); w = a * np.concatenate([np.ones((N, N, 1), 'f4'), tr[:, :, :-1]], 2); al = 1 - tr[:, :, -1]; I = lambda L: (w * L).sum(2) / np.maximum(al, 1e-3)
    r, c = divmod(v, 4); s = np.s_[r * N:r * N + N, c * N:c * N + N]
    A[s] = np.stack([I(lit(1, True)), I(lit(0, False)), al], 2); B[s] = np.stack([I(lit(1, False)), I(lit(0, True)), I(lit(2, True))], 2)
for n, q in (('bulut-a', A), ('bulut-b', B)): Image.fromarray((np.clip(q, 0, 1) * 255 + .5).astype('u1')).save(f'{D}/{n}.webp', quality=88, method=6); print(n, q.min((0, 1)), q.max((0, 1)), os.path.getsize(f'{D}/{n}.webp') // 1024, 'KB')
o = np.clip(A[..., 1:2] * .75 + A[..., 0:1] * .5 + .12, 0, 1) * np.array([1, .98, .95]); al = A[..., 2:3]; sky = np.array([.28, .47, .72]); Image.fromarray(((o * al + sky * (1 - al)) * 255).astype('u1')).save('/tmp/claude-0/s/304360259400/scratchpad/s64/cl.jpg')
