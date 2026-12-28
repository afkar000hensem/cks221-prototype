import { describe, it, expect } from 'vitest';

import {
    listActivities,
    getActivity,
    register
} from '../ActivityRegistry.js';

import { makeActivity } from '../Activity.js';


describe('activity engine', () => {

    it('registry finds every module by itself', () => {
        const ids = listActivities().map(a => a.id);

        expect(ids).toContain('phonics');
        expect(ids).toContain('quiz');
        expect(ids).toContain('counting');
        expect(ids).toContain('audiobook');
    });


    it('start() returns the questions', () => {
        const s = getActivity('phonics').start();

        expect(s.activity).toBe('phonics');
        expect(s.questions.length).toBeGreaterThan(0);
    });


    it('complete() gives a star when right and an error type when wrong', () => {
        const a = getActivity('phonics');
        const q = a.start().questions[0];

        expect(a.complete(q, q.answer)).toMatchObject({
            score: 1,
            stars: 1,
            errorType: null
        });

        expect(a.complete(q, 'd')).toMatchObject({
            score: 0,
            stars: 0,
            errorType: 'b/d mix-up'
        });
    });


    it('quiz covers abc, colour, shape and rhyme', () => {
        const types = new Set(
            getActivity('quiz').start().questions.map(q => q.errorType)
        );

        expect([...types].sort()).toEqual([
            'abc',
            'colour',
            'rhyme',
            'shape'
        ]);
    });


    it('rejects a broken activity', () => {
        expect(() => makeActivity({
            id: 'x',
            title: 'X',
            questions: [
                {
                    options: ['a'],
                    answer: 'z'
                }
            ]
        })).toThrow();
    });


    it('register() accepts a brand new activity', () => {
        register({
            id: 'tmp',
            title: 'T',
            questions: [
                {
                    prompt: '?',
                    options: ['a', 'b'],
                    answer: 'a'
                }
            ]
        });

        expect(getActivity('tmp')).toBeTruthy();
    });


    // NEW AUDIOBOOK TESTS

    it('audiobook contains a passage for every question', () => {
        const questions = getActivity('audiobook').start().questions;

        expect(questions.length).toBeGreaterThan(0);

        questions.forEach(q => {
            expect(q.passage).toBeTruthy();
        });
    });


    it('audiobook gives one star for a correct answer', () => {
        const activity = getActivity('audiobook');
        const questions = activity.start().questions;

        questions.forEach(q => {
            expect(activity.complete(q, q.answer)).toMatchObject({
                score: 1,
                stars: 1,
                errorType: null
            });
        });
    });


    it('audiobook returns listening error when the answer is wrong', () => {
        const activity = getActivity('audiobook');
        const questions = activity.start().questions;

        questions.forEach(q => {
            const wrongAnswer = q.options.find(option => option !== q.answer);

            expect(activity.complete(q, wrongAnswer)).toMatchObject({
                score: 0,
                stars: 0,
                errorType: 'listening'
            });
        });
    });

});