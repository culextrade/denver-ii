import { useState, useCallback } from 'react';
import { calculateAgeInMonths, calculateAdjustedAge } from '../utils/ageCalculator';
import {
    determineMilestoneStatus,
    calculateInterpretation,
    getMilestonesToTest
} from '../utils/interpretationEngine';
import milestonesData from '../data/milestones.json';

/**
 * Custom hook to manage Denver II assessment state
 */
export function useAssessment() {
    const [childInfo, setChildInfo] = useState({
        name: '',
        dateOfBirth: '',
        testDate: new Date().toISOString().split('T')[0],
        gestationalWeeks: null,
        isPremature: false
    });

    const [results, setResults] = useState({});

    // Calculate age
    const chronologicalAge = childInfo.dateOfBirth
        ? calculateAgeInMonths(new Date(childInfo.dateOfBirth), new Date(childInfo.testDate))
        : 0;

    const adjustedAge = childInfo.isPremature && childInfo.gestationalWeeks
        ? calculateAdjustedAge(chronologicalAge, childInfo.gestationalWeeks)
        : chronologicalAge;

    // Get milestones to display/test
    const allMilestones = milestonesData.milestones;
    const milestonesToTest = getMilestonesToTest(allMilestones, adjustedAge);

    // Calculate interpretation
    const getInterpretation = useCallback(() => {
        const resultEntries = Object.entries(results).map(([milestoneId, rawResult]) => {
            const milestone = allMilestones.find(m => m.id === milestoneId);
            if (!milestone) return null;

            const status = determineMilestoneStatus(milestone, adjustedAge, rawResult);
            return {
                milestoneId,
                domain: milestone.domain,
                status
            };
        }).filter(Boolean);

        return calculateInterpretation(resultEntries);
    }, [results, adjustedAge, allMilestones]);

    // Update child info
    const updateChildInfo = useCallback((field, value) => {
        setChildInfo(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    // Mark a milestone result
    const markMilestone = useCallback((milestoneId, result) => {
        setResults(prev => ({
            ...prev,
            [milestoneId]: result
        }));
    }, []);

    // Clear a milestone result
    const clearMilestone = useCallback((milestoneId) => {
        setResults(prev => {
            const newResults = { ...prev };
            delete newResults[milestoneId];
            return newResults;
        });
    }, []);

    // Reset the entire assessment
    const resetAssessment = useCallback(() => {
        setChildInfo({
            name: '',
            dateOfBirth: '',
            testDate: new Date().toISOString().split('T')[0],
            gestationalWeeks: null,
            isPremature: false
        });
        setResults({});
    }, []);

    // Get milestone with its result status
    const getMilestoneWithStatus = useCallback((milestoneId) => {
        const milestone = allMilestones.find(m => m.id === milestoneId);
        if (!milestone) return null;

        const rawResult = results[milestoneId];
        const status = rawResult
            ? determineMilestoneStatus(milestone, adjustedAge, rawResult)
            : null;

        return {
            ...milestone,
            rawResult,
            status
        };
    }, [allMilestones, results, adjustedAge]);

    return {
        // State
        childInfo,
        results,
        chronologicalAge,
        adjustedAge,

        // Data
        allMilestones,
        milestonesToTest,
        domains: milestonesData.domains,
        metadata: milestonesData.metadata,

        // Actions
        updateChildInfo,
        markMilestone,
        clearMilestone,
        resetAssessment,

        // Derived
        getInterpretation,
        getMilestoneWithStatus
    };
}
