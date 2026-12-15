
/////////////////////////////////////////////////////////////////////////
// Random numbers
/////////////////////////////////////////////////////////////////////////

uint rng_seed;

uint pcg_hash(uint v)
{
    uint state = v * 747796405u + 2891336453u;
    uint word = ((state >> ((state >> 28u) + 4u)) ^ state) * 277803737u;
    return (word >> 22u) ^ word;
}

float rand(inout uint seed)
{
    seed = pcg_hash(seed);
    return float(seed >> 8u) * (1.0/16777216.0);
}

// Each vertex of a path draws its random numbers from its own stream, keyed by the path's seed and the vertex.
// (With a single sequence, a change of the material that changes how many numbers one vertex draws would shift the
// numbers of all the later vertices, so every path would change. Keyed streams keep the paths of the same seed alike
// across small changes: the previews of an edit reuse their seeds, so that the noise holds still while the image
// changes; see Pathtracer.interactiveFrame.)
uint rng_path;

void rng_vertex(uint key)
{
    rng_seed = pcg_hash(rng_path ^ pcg_hash(key + 0x632BE5ABu));
}

// ---- low-discrepancy (quasi-Monte Carlo) sequences
// The Kronecker sequence of an irrational alpha, frac(n alpha + offset) for n = 0, 1, 2, ..., fills [0,1) evenly: in
// any run of N of its points, the fraction in an interval differs from the interval's length by O(log N / N) at most,
// for an alpha such as sqrt(2), where N random points differ by O(1/sqrt(N)). For several dimensions, each has its
// own alpha, and the alphas are rationally independent (no integer combination of them and 1 is 0): the points are
// then evenly spread in the cube (Weyl's equidistribution theorem), so the dimensions don't correlate. (The alphas
// below are: 1, sqrt(2), sqrt(3), sqrt(5) and sqrt(6) are independent, and rho, a root of a cubic, isn't in the field
// that the square roots generate, whose degree, 8, isn't a multiple of 3.) Here in fixed point, as the numbers of
// rand: (n alpha 2^32 + offset) mod 2^32.
const uint QMC_SQRT2  = 1779033704u;  // (sqrt(2) - 1) 2^32
const uint QMC_SQRT3  = 3144134278u;  // (sqrt(3) - 1) 2^32
const uint QMC_SQRT6  = 1930543745u;  // (sqrt(6) - 2) 2^32
const uint QMC_GOLDEN = 2654435769u;  // (the golden ratio - 1) 2^32 (= (sqrt(5) - 1)/2 2^32)
const uint QMC_R2_X   = 3242174889u;  // Roberts' R2 sequence (2D): 1/rho and 1/rho^2, rho being the plastic number
const uint QMC_R2_Y   = 2447445414u;  //   (rho^3 = rho + 1), times 2^32

float qmc(uint n, uint alpha, uint offset)
{
    return float((n*alpha + offset) >> 8u) * (1.0/16777216.0);
}

