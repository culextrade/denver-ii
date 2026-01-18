/**
 * Denver II Interpretation Engine
 * Determines test results based on milestone outcomes
 */

/**
 * Result status constants
 */
export const ResultStatus = {
    PASS: 'pass',
    FAIL: 'fail',
    CAUTION: 'caution',
    DELAY: 'delay',
    NO_OPPORTUNITY: 'no_opportunity',
    REFUSAL: 'refusal'
};

/**
 * Overall interpretation constants
 */
export const Interpretation = {
    NORMAL: 'normal',
    SUSPECT: 'suspect',
    UNTESTABLE: 'untestable'
};

/**
 * Determine the status of a milestone based on test result and age position
 * @param {Object} milestone - The milestone object with percentile data
 * @param {number} ageInMonths - Child's age in months
 * @param {string} rawResult - Raw test result ('pass', 'fail', 'no_opportunity', 'refusal')
 * @returns {string} Interpreted status
 */
export function determineMilestoneStatus(milestone, ageInMonths, rawResult) {
    const { percentiles } = milestone;

    // Pass through non-fail results
    if (rawResult === ResultStatus.PASS) {
        return ResultStatus.PASS;
    }

    if (rawResult === ResultStatus.NO_OPPORTUNITY) {
        return ResultStatus.NO_OPPORTUNITY;
    }

    if (rawResult === ResultStatus.REFUSAL) {
        return ResultStatus.REFUSAL;
    }

    // For fails, determine if it's a delay or caution based on age position
    if (rawResult === ResultStatus.FAIL) {
        // Age is to the right of 90th percentile - this is a DELAY
        if (ageInMonths > percentiles.p90) {
            return ResultStatus.DELAY;
        }

        // Age is between 75th and 90th percentile - this is a CAUTION
        if (ageInMonths >= percentiles.p75 && ageInMonths <= percentiles.p90) {
            return ResultStatus.CAUTION;
        }

        // Age is before 75th percentile - just a regular fail (expected)
        return ResultStatus.FAIL;
    }

    return rawResult;
}

/**
 * Calculate overall test interpretation
 * @param {Array} results - Array of milestone results with status
 * @returns {Object} Interpretation result with type and counts
 */
export function calculateInterpretation(results) {
    let delays = 0;
    let cautions = 0;
    let refusals = 0;

    results.forEach(result => {
        switch (result.status) {
            case ResultStatus.DELAY:
                delays++;
                break;
            case ResultStatus.CAUTION:
                cautions++;
                break;
            case ResultStatus.REFUSAL:
                refusals++;
                break;
            default:
                break;
        }
    });

    // Determine interpretation
    let interpretation;
    let description;

    if (refusals > 0) {
        interpretation = Interpretation.UNTESTABLE;
        description = 'Test is untestable due to refusals. Reschedule for a later date.';
    } else if (delays >= 1 || cautions >= 2) {
        interpretation = Interpretation.SUSPECT;
        description = 'Suspect developmental delay. Recommend further evaluation.';
    } else {
        interpretation = Interpretation.NORMAL;
        description = 'Development appears normal. Continue routine screening.';
    }

    return {
        interpretation,
        description,
        counts: {
            delays,
            cautions,
            refusals,
            passes: results.filter(r => r.status === ResultStatus.PASS).length,
            noOpportunity: results.filter(r => r.status === ResultStatus.NO_OPPORTUNITY).length
        }
    };
}

/**
 * Get milestones that should be tested at the given age
 * Tests items where age line intersects the milestone bar (p25 to p90)
 * @param {Array} milestones - All milestones
 * @param {number} ageInMonths - Child's age in months
 * @returns {Array} Milestones to test
 */
export function getMilestonesToTest(milestones, ageInMonths) {
    return milestones.filter(m => {
        // Include milestones where age line intersects the bar
        // Bar extends from p25 to p90
        return ageInMonths >= m.percentiles.p25 && ageInMonths <= m.percentiles.p90;
    });
}

/**
 * Get domain summary
 * @param {Array} results - All results
 * @param {string} domainId - Domain to summarize
 * @returns {Object} Domain summary
 */
export function getDomainSummary(results, domainId) {
    const domainResults = results.filter(r => r.domain === domainId);

    return {
        total: domainResults.length,
        passes: domainResults.filter(r => r.status === ResultStatus.PASS).length,
        delays: domainResults.filter(r => r.status === ResultStatus.DELAY).length,
        cautions: domainResults.filter(r => r.status === ResultStatus.CAUTION).length,
        refusals: domainResults.filter(r => r.status === ResultStatus.REFUSAL).length
    };
}
