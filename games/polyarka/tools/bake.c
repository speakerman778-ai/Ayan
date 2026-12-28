// Трассировка пути для карт из коробок: свет неба, солнце с полутенью, лампы, отражённый свет.
// вход: файл от bake.mjs; выход: float RGBA карты света (rgb непрямой свет, a солнце) и пробы.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <pthread.h>
#include <stdint.h>
typedef struct { float x, y, z; } v3;
static inline v3 V(float x, float y, float z) { v3 r = {x, y, z}; return r; }
static inline v3 ad(v3 a, v3 b) { return V(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline v3 ml(v3 a, float k) { return V(a.x * k, a.y * k, a.z * k); }
static inline v3 mm(v3 a, v3 b) { return V(a.x * b.x, a.y * b.y, a.z * b.z); }
static inline float dt(v3 a, v3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline v3 nz(v3 a) { return ml(a, 1.f / sqrtf(dt(a, a) + 1e-20f)); }
typedef struct { float lo[3], hi[3], c[3], top[3]; } Box;
typedef struct { float lo[3], hi[3]; int l, r, s, n; } Node;
typedef struct { float o[3], u[3], v[3], n[3], lu, lv; int x, y, w, h, bi; } Face;
typedef struct { float p[3], c[3], r; } Lamp;
static Box *B; static int nB; static Node N[8192]; static int nN; static int *I; static Face *F; static int nF; static Lamp *L; static int nL;
static float sd[3], sc[3], ssoft, sTop[3], sHor[3], sGnd[3], gAlb[3]; static int W, H, SPP, PSPP, indoor; static float *out, *prb; static int pnx, pny, pnz; static float px0, pz0, py[16];
typedef struct { uint32_t s; } Rng; static inline float rf(Rng *r) { r->s ^= r->s << 13; r->s ^= r->s >> 17; r->s ^= r->s << 5; return (r->s >> 8) * (1.f / 16777216.f); }
static int build(int s, int n) {
	int k = nN++; Node *q = &N[k]; for (int a = 0; a < 3; a++) { q->lo[a] = 1e9; q->hi[a] = -1e9; } for (int i = s; i < s + n; i++) for (int a = 0; a < 3; a++) { q->lo[a] = fminf(q->lo[a], B[I[i]].lo[a]); q->hi[a] = fmaxf(q->hi[a], B[I[i]].hi[a]); }
	q->s = s; q->n = n; q->l = q->r = -1; if (n <= 3) return k; int ax = 0; float e = 0; for (int a = 0; a < 3; a++) if (q->hi[a] - q->lo[a] > e) { e = q->hi[a] - q->lo[a]; ax = a; }
	for (int i = s + 1; i < s + n; i++) { int t = I[i]; float c = B[t].lo[ax] + B[t].hi[ax]; int j = i - 1; while (j >= s && B[I[j]].lo[ax] + B[I[j]].hi[ax] > c) { I[j + 1] = I[j]; j--; } I[j + 1] = t; }
	int m = n / 2; N[k].n = 0; int l = build(s, m), r = build(s + m, n - m); N[k].l = l; N[k].r = r; return k;
}
static inline int bx(const float *lo, const float *hi, v3 o, v3 iv, float mx, float *t, int *ax) {
	float a = (lo[0] - o.x) * iv.x, b = (hi[0] - o.x) * iv.x, x0 = fminf(a, b), x1 = fmaxf(a, b); a = (lo[1] - o.y) * iv.y; b = (hi[1] - o.y) * iv.y; float y0 = fminf(a, b), y1 = fmaxf(a, b); a = (lo[2] - o.z) * iv.z; b = (hi[2] - o.z) * iv.z; float z0 = fminf(a, b), z1 = fmaxf(a, b);
	float n = fmaxf(x0, fmaxf(y0, z0)), f = fminf(x1, fminf(y1, z1)); if (n > f || f < 1e-4f || n > mx) return 0; *t = n; if (ax) *ax = n == x0 ? 0 : n == y0 ? 1 : 2; return 1;
}
static inline float sg(float x) { return x < 0 ? -1.f : 1.f; }
/* ближайшее попадание; any=1: любая преграда */
static int hit(v3 o, v3 d, float mx, int any, float *tt, v3 *n, int *id) {
	v3 iv = V(1.f / (fabsf(d.x) < 1e-8f ? 1e-8f * sg(d.x) : d.x), 1.f / (fabsf(d.y) < 1e-8f ? 1e-8f * sg(d.y) : d.y), 1.f / (fabsf(d.z) < 1e-8f ? 1e-8f * sg(d.z) : d.z)); float best = mx; int hi = -2;
	if (d.y < 0) { float t = -o.y / d.y; if (t > 1e-4f && t < best) { if (any) return 1; best = t; hi = -1; if (n) *n = V(0, 1, 0); } }
	int st[64], sp = 0; st[sp++] = 0; while (sp) { Node *q = &N[st[--sp]]; float t; if (!bx(q->lo, q->hi, o, iv, best, &t, 0)) continue; if (q->l >= 0) { st[sp++] = q->l; st[sp++] = q->r; continue; }
		for (int i = q->s; i < q->s + q->n; i++) { int ax; if (bx(B[I[i]].lo, B[I[i]].hi, o, iv, best, &t, &ax) && t > 1e-4f) { if (any) return 1; best = t; hi = I[i]; if (n) *n = ax == 0 ? V(-sg(d.x), 0, 0) : ax == 1 ? V(0, -sg(d.y), 0) : V(0, 0, -sg(d.z)); } } }
	if (hi == -2) return 0; *tt = best; *id = hi; return 1;
}
static v3 sky(v3 d) { float y = d.y; if (y < 0) return V(sGnd[0], sGnd[1], sGnd[2]); float k = powf(y, .55f); return V(sHor[0] + (sTop[0] - sHor[0]) * k, sHor[1] + (sTop[1] - sHor[1]) * k, sHor[2] + (sTop[2] - sHor[2]) * k); }
static void fr(v3 n, v3 *a, v3 *b) { *a = fabsf(n.y) < .9f ? nz(V(n.z, 0, -n.x)) : V(1, 0, 0); *b = V(n.y * a->z - n.z * a->y, n.z * a->x - n.x * a->z, n.x * a->y - n.y * a->x); }
static v3 cosd(v3 n, Rng *r) { v3 a, b; fr(n, &a, &b); float u = rf(r), p = 6.2831853f * rf(r), s = sqrtf(u); return nz(ad(ad(ml(a, s * cosf(p)), ml(b, s * sinf(p))), ml(n, sqrtf(1 - u)))); }
static float sun(v3 p, v3 n, Rng *r) { v3 s = V(sd[0], sd[1], sd[2]); if (dt(s, n) <= 0) return 0; v3 a, b; fr(s, &a, &b); float q = ssoft * sqrtf(rf(r)), h = 6.2831853f * rf(r); v3 d = nz(ad(s, ad(ml(a, q * cosf(h)), ml(b, q * sinf(h))))); float t; int id; return hit(p, d, 200, 1, &t, 0, &id) ? 0 : 1; }
static v3 lamp(v3 p, v3 n, Rng *r, int i) { Lamp *l = &L[i]; v3 q = V(l->p[0] + (rf(r) - .5f) * 2 * l->r, l->p[1] + (rf(r) - .5f) * l->r, l->p[2] + (rf(r) - .5f) * 2 * l->r); v3 d = V(q.x - p.x, q.y - p.y, q.z - p.z); float D = dt(d, d); if (D > 900) return V(0, 0, 0); float k = sqrtf(D); d = ml(d, 1 / k); float c = n.x == 9 ? .3f : dt(d, n); if (c <= 0) return V(0, 0, 0); float t; int id; if (hit(p, d, k - .02f, 1, &t, 0, &id)) return V(0, 0, 0); return ml(V(l->c[0], l->c[1], l->c[2]), c / fmaxf(D, .12f)); }
static v3 lamps(v3 p, v3 n, Rng *r, int all) { v3 s = V(0, 0, 0); if (!nL) return s; if (all) { for (int i = 0; i < nL; i++) s = ad(s, lamp(p, n, r, i)); return s; } int k = nL < 2 ? nL : 2; for (int j = 0; j < k; j++) s = ad(s, lamp(p, n, r, (int)(rf(r) * nL) % nL)); return ml(s, (float)nL / k); }
static v3 path(v3 p, v3 d, Rng *r) {
	v3 T = V(1, 1, 1), s = V(0, 0, 0); for (int b = 0; b < 4; b++) { float t; v3 n; int id; if (!hit(p, d, 400, 0, &t, &n, &id)) return ad(s, mm(T, sky(d))); p = ad(ad(p, ml(d, t)), ml(n, 2e-3f)); v3 al = id < 0 ? V(gAlb[0], gAlb[1], gAlb[2]) : n.y > .5f ? V(B[id].top[0], B[id].top[1], B[id].top[2]) : V(B[id].c[0], B[id].c[1], B[id].c[2]); T = mm(T, al); float nl = dt(n, V(sd[0], sd[1], sd[2])); v3 e = lamps(p, n, r, 0); if (nl > 0 && sun(p, n, r) > 0) e = ad(e, ml(V(sc[0], sc[1], sc[2]), nl)); s = ad(s, mm(T, e)); d = cosd(n, r); if (b > 1 && T.x + T.y + T.z < .12f) break; } return s;
}
static int inside(v3 p) { if (p.y < -1e-3f) return 1; for (int i = 0; i < nB; i++) if (p.x > B[i].lo[0] + 1e-3f && p.x < B[i].hi[0] - 1e-3f && p.y > B[i].lo[1] + 1e-3f && p.y < B[i].hi[1] - 1e-3f && p.z > B[i].lo[2] + 1e-3f && p.z < B[i].hi[2] - 1e-3f) return 1; return 0; }
static int nextF, nextP; static pthread_mutex_t mx = PTHREAD_MUTEX_INITIALIZER; static int curRow;
static void row(int f, int j, Rng *r) {
	Face *q = &F[f]; v3 n = V(q->n[0], q->n[1], q->n[2]); for (int i = 0; i < q->w; i++) { v3 I0 = V(0, 0, 0); float S = 0, Sn = 0; int ok = 0; v3 dl = V(0, 0, 0); int dn = 0;
		for (int k = 0; k < SPP; k++) { float a = (i + rf(r)) / q->w * q->lu, b = (j + rf(r)) / q->h * q->lv; v3 p = V(q->o[0] + q->u[0] * a + q->v[0] * b + n.x * 3e-3f, q->o[1] + q->u[1] * a + q->v[1] * b + n.y * 3e-3f, q->o[2] + q->u[2] * a + q->v[2] * b + n.z * 3e-3f); if (k < 8 || (k & 7) == 0) if (inside(p)) { if (k > 24 && !ok) break; continue; } ok++; I0 = ad(I0, path(p, cosd(n, r), r)); if (k < 40) { S += sun(p, n, r); Sn++; } if (k % 6 == 0) { dl = ad(dl, lamps(p, n, r, 1)); dn++; } }
		float *o = out + ((q->y + j) * W + q->x + i) * 4; if (!ok) { o[3] = -1; continue; } I0 = ml(I0, 1.f / ok); if (dn) I0 = ad(I0, ml(dl, 1.f / dn)); o[0] = I0.x; o[1] = I0.y; o[2] = I0.z; o[3] = Sn ? S / Sn : 0; }
}
static void *work(void *a) { Rng r = {(uint32_t)(size_t)a * 7919u + 12345u}; for (;;) { pthread_mutex_lock(&mx); int f = nextF, j = curRow, p = -1; if (f < nF) { if (++curRow >= F[f].h) { curRow = 0; nextF++; } } else p = nextP++; pthread_mutex_unlock(&mx); if (f < nF) { row(f, j, &r); continue; } if (p >= pnz * pny) return 0;
		int iz = p % pnz, iy = p / pnz; for (int ix = 0; ix < pnx; ix++) { v3 c = V(px0 + ix, py[iy], pz0 + iz); float *o = prb + ((iy * pnz + iz) * pnx + ix) * 4; if (inside(c)) { o[3] = -1; continue; } v3 s = V(0, 0, 0); float S = 0; for (int k = 0; k < PSPP; k++) { float z = 2 * rf(&r) - 1, h = 6.2831853f * rf(&r), q = sqrtf(1 - z * z); s = ad(s, path(c, V(q * cosf(h), z, q * sinf(h)), &r)); } s = ml(s, 1.f / PSPP); for (int k = 0; k < 4; k++) s = ad(s, ml(lamps(c, V(9, 0, 0), &r, 1), .25f)); for (int k = 0; k < 12; k++) S += sun(c, V(sd[0], sd[1], sd[2]), &r); o[0] = s.x; o[1] = s.y; o[2] = s.z; o[3] = S / 12; } } }
int main(int c, char **a) {
	FILE *f = fopen(a[1], "rb"); int h[12]; if (!f || fread(h, 4, 12, f) != 12) return 1; W = h[0]; H = h[1]; nB = h[2]; nF = h[3]; nL = h[4]; pnx = h[5]; pny = h[6]; pnz = h[7]; indoor = h[8]; SPP = atoi(a[3]); PSPP = atoi(a[4]);
	#define RD(p, n) if (fread(p, 4, n, f) != (size_t)(n)) return 2
	RD(sd, 3); RD(sc, 3); RD(&ssoft, 1); RD(sTop, 3); RD(sHor, 3); RD(sGnd, 3); RD(gAlb, 3); RD(&px0, 1); RD(&pz0, 1); RD(py, pny); B = malloc(sizeof(Box) * (nB + 1)); RD(B, nB * 12); F = malloc(sizeof(Face) * nF); RD(F, nF * 19); L = malloc(sizeof(Lamp) * (nL + 1)); RD(L, nL * 7); fclose(f);
	I = malloc(4 * nB + 4); for (int i = 0; i < nB; i++) I[i] = i; build(0, nB); out = calloc((size_t)W * H * 4, 4); for (int i = 0; i < W * H; i++) out[i * 4 + 3] = -1; prb = calloc((size_t)pnx * pny * pnz * 4, 4); int T = c > 5 ? atoi(a[5]) : 4; pthread_t t[16]; for (int i = 0; i < T; i++) pthread_create(&t[i], 0, work, (void *)(size_t)(i + 1)); for (int i = 0; i < T; i++) pthread_join(t[i], 0);
	f = fopen(a[2], "wb"); fwrite(out, 4, (size_t)W * H * 4, f); fwrite(prb, 4, (size_t)pnx * pny * pnz * 4, f); fclose(f); return 0;
}
