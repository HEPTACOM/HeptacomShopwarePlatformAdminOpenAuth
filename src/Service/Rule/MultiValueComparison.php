<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Service\Rule;

use Shopware\Core\Framework\Rule\Exception\UnsupportedOperatorException;
use Shopware\Core\Framework\Rule\Rule;

class MultiValueComparison
{
    /**
     * Compares a multi-valued attribute with a list of expected values, case-insensitive.
     *
     * "=" matches if ANY value is in the list, "!=" matches if NONE of the values is in the list.
     * An empty or absent attribute never matches, neither for "=" nor for "!=" (fail closed).
     *
     * @param array<mixed> $values
     * @param array<mixed> $expected
     */
    public static function stringArray(array $values, array $expected, string $operator): bool
    {
        if ($operator !== Rule::OPERATOR_EQ && $operator !== Rule::OPERATOR_NEQ) {
            throw new UnsupportedOperatorException($operator, self::class);
        }

        if ($operator === Rule::OPERATOR_NEQ && \array_filter($values, static fn ($value): bool => !\is_scalar($value)) !== []) {
            return false;
        }

        $values = \array_map(
            static fn ($value): string => \mb_strtolower((string) $value),
            \array_filter($values, 'is_scalar')
        );

        if ($values === []) {
            return false;
        }

        $expected = \array_map(static fn ($value): string => \mb_strtolower((string) $value), $expected);
        $intersects = \array_intersect($values, $expected) !== [];

        return $operator === Rule::OPERATOR_EQ ? $intersects : !$intersects;
    }
}
