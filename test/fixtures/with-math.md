# Markdown with Mathematical Expressions

This document demonstrates how to include mathematical notation in markdown using both inline and block-level math syntax.

## Introduction to Mathematical Markup

Mathematical expressions can be embedded directly into markdown documents using LaTeX syntax. This is particularly useful for scientific and technical documentation.

## Inline Math Examples

Here are some common mathematical expressions written inline:

- Einstein's famous equation is $E = mc^2$, which relates energy to mass.
- The definite integral $\int_0^1 x^2 dx = \frac{1}{3}$ calculates the area under a curve.
- The Pythagorean theorem states that $a^2 + b^2 = c^2$ for right triangles.
- The golden ratio is approximately $\phi = \frac{1 + \sqrt{5}}{2} \approx 1.618$.
- A limit can be written as $\lim_{n \to \infty} \frac{1}{n} = 0$.
- The derivative is denoted as $\frac{dy}{dx}$ or $f'(x)$.
- Summation notation: $\sum_{i=1}^{n} i = \frac{n(n+1)}{2}$.

## Block-Level Math

### Quadratic Formula

The solutions to a quadratic equation $ax^2 + bx + c = 0$ are given by:

$$x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$$

This is one of the most fundamental formulas in algebra and is used to find the roots of polynomial equations.

### Matrix Notation

Matrix operations are essential in linear algebra:

$$
\begin{bmatrix}
a & b \\
c & d
\end{bmatrix}
\begin{bmatrix}
x \\
y
\end{bmatrix}
=
\begin{bmatrix}
ax + by \\
cx + dy
\end{bmatrix}
$$

### System of Equations

A system of linear equations can be expressed as:

$$
\begin{cases}
2x + 3y = 8 \\
x - y = 1
\end{cases}
$$

### Taylor Series Expansion

The exponential function can be approximated by its Taylor series:

$$e^x = \sum_{n=0}^{\infty} \frac{x^n}{n!} = 1 + x + \frac{x^2}{2!} + \frac{x^3}{3!} + \cdots$$

### Trigonometric Identity

One of the most important trigonometric identities is Euler's formula:

$$e^{ix} = \cos(x) + i\sin(x)$$

### Calculus: Integration by Parts

The integration by parts formula is:

$$\int u \, dv = uv - \int v \, du$$

## Physics Equations

### Newton's Second Law

$$F = ma$$

Where $F$ is the force applied, $m$ is the mass, and $a$ is the acceleration.

### Kinetic Energy

The kinetic energy of an object is:

$$KE = \frac{1}{2}mv^2$$

### Maxwell's Equations

One of Maxwell's equations (Gauss's law) in integral form:

$$\oint_S \vec{E} \cdot d\vec{A} = \frac{Q_{enc}}{\epsilon_0}$$

## Chemistry Equations

### Ideal Gas Law

The ideal gas law relates pressure, volume, temperature, and number of moles:

$$PV = nRT$$

Where $P$ is pressure, $V$ is volume, $n$ is the number of moles, $R$ is the gas constant, and $T$ is temperature.

## Statistics and Probability

### Normal Distribution

The probability density function of a normal distribution is:

$$f(x) = \frac{1}{\sigma\sqrt{2\pi}} e^{-\frac{(x-\mu)^2}{2\sigma^2}}$$

Where $\mu$ is the mean and $\sigma$ is the standard deviation.

### Variance Formula

$$\text{Var}(X) = E[X^2] - (E[X])^2$$

## Complex Mathematical Expression

Here's a more complex block expression combining multiple concepts:

$$
\nabla \times \vec{B} - \mu_0 \epsilon_0 \frac{\partial \vec{E}}{\partial t} = \mu_0 \vec{J}
$$

This is one of Maxwell's equations, specifically Ampère–Maxwell law.

## Mixed Content Example

In the context of signal processing, the Fourier transform $\mathcal{F}\{f(t)\}$ converts a time-domain signal to the frequency domain. The inverse Fourier transform is:

$$f(t) = \frac{1}{2\pi} \int_{-\infty}^{\infty} F(\omega) e^{i\omega t} d\omega$$

This relationship is fundamental to understanding how signals can be analyzed in different domains.

## Conclusion

Mathematical expressions in markdown allow for precise and professional presentation of technical content. Both inline expressions like $\lambda = \frac{h}{p}$ (de Broglie wavelength) and block-level equations provide flexibility in how mathematical concepts can be integrated into documentation.
