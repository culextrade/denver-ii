/**
 * Age Calculator Utilities for Denver II Developmental Screening
 * Handles chronological age calculation and premature infant correction
 */

/**
 * Calculate age in months between two dates
 * @param {Date} birthDate - Child's date of birth
 * @param {Date} testDate - Date of the test
 * @returns {number} Age in months (with decimal precision)
 */
export function calculateAgeInMonths(birthDate, testDate) {
    const birth = new Date(birthDate);
    const test = new Date(testDate);

    const years = test.getFullYear() - birth.getFullYear();
    const months = test.getMonth() - birth.getMonth();
    const days = test.getDate() - birth.getDate();

    let totalMonths = years * 12 + months;

    // Add fractional month based on days
    const daysInMonth = new Date(test.getFullYear(), test.getMonth() + 1, 0).getDate();
    totalMonths += days / daysInMonth;

    return Math.max(0, totalMonths);
}

/**
 * Calculate adjusted age for premature infants
 * Correction is applied up to 24 months chronological age
 * @param {number} chronologicalAgeMonths - Chronological age in months
 * @param {number} gestationalWeeks - Gestational age at birth (in weeks)
 * @returns {number} Adjusted age in months
 */
export function calculateAdjustedAge(chronologicalAgeMonths, gestationalWeeks) {
    // Full term is 40 weeks
    const FULL_TERM_WEEKS = 40;
    const MAX_CORRECTION_AGE_MONTHS = 24;

    // If born at or after 37 weeks, considered full term - no correction
    if (gestationalWeeks >= 37) {
        return chronologicalAgeMonths;
    }

    // If over 24 months chronological age, no more correction
    if (chronologicalAgeMonths > MAX_CORRECTION_AGE_MONTHS) {
        return chronologicalAgeMonths;
    }

    // Calculate weeks premature
    const weeksPremature = FULL_TERM_WEEKS - gestationalWeeks;

    // Convert weeks to months (approximately 4.33 weeks per month)
    const monthsCorrection = weeksPremature / 4.33;

    // Adjusted age = chronological age - prematurity correction
    const adjustedAge = chronologicalAgeMonths - monthsCorrection;

    return Math.max(0, adjustedAge);
}

/**
 * Format age for display
 * @param {number} ageInMonths - Age in months
 * @returns {string} Formatted age string (e.g., "1 year 3 months" or "6 months")
 */
export function formatAge(ageInMonths) {
    const years = Math.floor(ageInMonths / 12);
    const months = Math.round(ageInMonths % 12);

    if (years === 0) {
        return months === 1 ? '1 month' : `${months} months`;
    }

    const yearText = years === 1 ? '1 year' : `${years} years`;

    if (months === 0) {
        return yearText;
    }

    const monthText = months === 1 ? '1 month' : `${months} months`;
    return `${yearText} ${monthText}`;
}

/**
 * Calculate age in days
 * @param {Date} birthDate - Child's date of birth
 * @param {Date} testDate - Date of the test
 * @returns {number} Age in days
 */
export function calculateAgeInDays(birthDate, testDate) {
    const birth = new Date(birthDate);
    const test = new Date(testDate);
    const diffTime = test - birth;
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Check if age is within valid Denver II range (0-72 months)
 * @param {number} ageInMonths - Age in months
 * @returns {boolean} True if within valid range
 */
export function isValidDenverAge(ageInMonths) {
    return ageInMonths >= 0 && ageInMonths <= 72;
}
