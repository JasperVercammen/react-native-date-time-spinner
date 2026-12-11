import React from "react";

import { fireEvent, render } from "@testing-library/react-native";

import type { generateStyles } from "../components/DateTimeSpinner/styles";
import DurationScroll from "../components/DurationScroll";

describe("DurationScroll", () => {
    const onDurationChangeMock = jest.fn();
    const emptyStyles = {
        pickerContainer: {},
        pickerLabelContainer: {},
        pickerLabel: {},
        pickerItemContainer: {},
        pickerItem: {},
        disabledPickerContainer: {},
        disabledPickerItem: {},
        pickerGradientOverlay: {},
    } as ReturnType<typeof generateStyles>;

    it("renders without crashing", () => {
        const { getByTestId } = render(
            <DurationScroll
                interval={1}
                maximumValue={1}
                onDurationChange={onDurationChangeMock}
                padWithNItems={0}
                repeatNumbersNTimesNotExplicitlySet={true}
                styles={emptyStyles}
                testID="duration-scroll"
            />
        );
        const component = getByTestId("duration-scroll");
        expect(component).toBeDefined();
    });

    it("renders the correct number of items", () => {
        const { getAllByTestId } = render(
            <DurationScroll
                interval={1}
                maximumValue={23}
                onDurationChange={onDurationChangeMock}
                padWithNItems={1}
                repeatNumbersNTimesNotExplicitlySet={true}
                styles={emptyStyles}
            />
        );
        const items = getAllByTestId("picker-item");
        expect(items.length).toBeGreaterThan(0);
    });

    it("supports non-zero start values", () => {
        const { getByTestId } = render(
            <DurationScroll
                interval={1}
                maximumValue={12}
                onDurationChange={onDurationChangeMock}
                padWithNItems={0}
                repeatNumbersNTimesNotExplicitlySet={true}
                startFrom={1}
                styles={emptyStyles}
                testID="duration-scroll"
            />
        );

        expect(getByTestId("duration-scroll")).toBeDefined();
    });

    it("handles different intervals", () => {
        const { getAllByTestId } = render(
            <DurationScroll
                interval={5}
                maximumValue={55}
                onDurationChange={onDurationChangeMock}
                padWithNItems={1}
                repeatNumbersNTimesNotExplicitlySet={true}
                styles={emptyStyles}
            />
        );
        const items = getAllByTestId("picker-item");
        expect(items).toBeDefined();
    });

    it("renders with zero padWithNItems", () => {
        const { getByTestId } = render(
            <DurationScroll
                interval={1}
                maximumValue={59}
                onDurationChange={onDurationChangeMock}
                padWithNItems={0}
                repeatNumbersNTimesNotExplicitlySet={true}
                styles={emptyStyles}
                testID="duration-scroll"
            />
        );
        const component = getByTestId("duration-scroll");
        expect(component).toBeDefined();
    });

    it("handles large maximumValue", () => {
        const { getByTestId } = render(
            <DurationScroll
                interval={1}
                maximumValue={999}
                onDurationChange={onDurationChangeMock}
                padWithNItems={1}
                repeatNumbersNTimesNotExplicitlySet={true}
                styles={emptyStyles}
                testID="duration-scroll"
            />
        );
        const component = getByTestId("duration-scroll");
        expect(component).toBeDefined();
    });

    it("handles repeatNumbersNTimesNotExplicitlySet set to false", () => {
        const { getByTestId } = render(
            <DurationScroll
                interval={1}
                maximumValue={59}
                onDurationChange={onDurationChangeMock}
                padWithNItems={1}
                repeatNumbersNTimesNotExplicitlySet={false}
                styles={emptyStyles}
                testID="duration-scroll"
            />
        );
        const component = getByTestId("duration-scroll");
        expect(component).toBeDefined();
    });

    describe("width stabilization", () => {
        const monthNames = [
            "January",
            "February",
            "March",
            "April",
            "May",
            "June",
            "July",
            "August",
            "September",
            "October",
            "November",
            "December",
        ];
        const formatMonth = (value: number) => monthNames[value - 1];

        it("renders one hidden sizer item per distinct label by default", () => {
            const { getAllByTestId, getByTestId } = render(
                <DurationScroll
                    formatValue={formatMonth}
                    interval={1}
                    maximumValue={12}
                    onDurationChange={onDurationChangeMock}
                    padWithNItems={1}
                    repeatNumbersNTimes={5}
                    repeatNumbersNTimesNotExplicitlySet={false}
                    startFrom={1}
                    styles={emptyStyles}
                    testID="duration-scroll"
                />
            );

            // The sizer is hidden from accessibility, so opt into hidden elements.
            expect(
                getByTestId("width-sizer", { includeHiddenElements: true })
            ).toBeDefined();
            // 12 distinct months, deduped even though the list repeats them 5x.
            expect(
                getAllByTestId("width-sizer-item", {
                    includeHiddenElements: true,
                })
            ).toHaveLength(12);
        });

        it("omits the sizer when stabilizeWidth is false", () => {
            const { queryByTestId } = render(
                <DurationScroll
                    formatValue={formatMonth}
                    interval={1}
                    maximumValue={12}
                    onDurationChange={onDurationChangeMock}
                    padWithNItems={1}
                    repeatNumbersNTimesNotExplicitlySet={false}
                    stabilizeWidth={false}
                    startFrom={1}
                    styles={emptyStyles}
                    testID="duration-scroll"
                />
            );

            expect(
                queryByTestId("width-sizer", { includeHiddenElements: true })
            ).toBeNull();
        });
    });
    describe("pickerFeedback", () => {
        const itemStyles = {
            ...emptyStyles,
            pickerItemContainer: { height: 50 },
        } as ReturnType<typeof generateStyles>;

        const scrollTo = (
            flatList: ReturnType<ReturnType<typeof render>["getByTestId"]>,
            y: number
        ) =>
            fireEvent.scroll(flatList, {
                nativeEvent: {
                    contentOffset: { y },
                    contentSize: { height: 550, width: 100 },
                    layoutMeasurement: { height: 50, width: 100 },
                },
            });

        const renderScroll = (
            pickerFeedback: jest.Mock,
            pickerFeedbackMode?: "scrollEnd" | "item"
        ) =>
            render(
                <DurationScroll
                    disableInfiniteScroll
                    interval={1}
                    maximumValue={10}
                    onDurationChange={onDurationChangeMock}
                    padWithNItems={0}
                    pickerFeedback={pickerFeedback}
                    pickerFeedbackMode={pickerFeedbackMode}
                    repeatNumbersNTimesNotExplicitlySet={true}
                    styles={itemStyles}
                />
            ).getByTestId("duration-scroll-flatlist");

        it("calls pickerFeedback on scroll end by default, not while scrolling", () => {
            const pickerFeedback = jest.fn();
            const flatList = renderScroll(pickerFeedback);

            scrollTo(flatList, 0);
            scrollTo(flatList, 100);
            expect(pickerFeedback).not.toHaveBeenCalled();

            fireEvent(flatList, "momentumScrollEnd", {
                nativeEvent: { contentOffset: { y: 100 } },
            });
            expect(pickerFeedback).toHaveBeenCalledTimes(1);
        });

        it("calls pickerFeedback for each item passing the centre in item mode", () => {
            const pickerFeedback = jest.fn();
            const flatList = renderScroll(pickerFeedback, "item");

            scrollTo(flatList, 0);
            scrollTo(flatList, 20);
            scrollTo(flatList, 30);
            scrollTo(flatList, 60);
            scrollTo(flatList, 110);
            scrollTo(flatList, 150);
            expect(pickerFeedback).toHaveBeenCalledTimes(3);

            fireEvent(flatList, "momentumScrollEnd", {
                nativeEvent: { contentOffset: { y: 150 } },
            });
            expect(pickerFeedback).toHaveBeenCalledTimes(3);
        });
    });
});
