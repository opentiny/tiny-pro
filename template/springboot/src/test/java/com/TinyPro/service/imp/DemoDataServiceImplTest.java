package com.TinyPro.service.imp;

import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;

class DemoDataServiceImplTest {

    @Test
    void includesTheWholeEndDateWhenOnlyADateIsProvided() {
        DemoDataServiceImpl service = new DemoDataServiceImpl(null);

        Map<String, Object> result = service.getUserCenterData(Map.of("endTime", "2026-11-04"));

        List<Map<String, Object>> tableData = tableData(result);
        assertEquals(List.of("1", "2"), tableData.stream()
                .map(row -> String.valueOf(row.get("id")))
                .toList());
    }

    @Test
    void preservesTheExistingBehaviorForFullTimestampEndTime() {
        DemoDataServiceImpl service = new DemoDataServiceImpl(null);

        Map<String, Object> result = service.getUserCenterData(
                Map.of("endTime", "2026-11-04 11:19:59")
        );

        List<Map<String, Object>> tableData = tableData(result);
        assertEquals(List.of("1"), tableData.stream()
                .map(row -> String.valueOf(row.get("id")))
                .toList());
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> tableData(Map<String, Object> result) {
        return (List<Map<String, Object>>) result.get("tableData");
    }
}
