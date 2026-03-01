import React, { useRef, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, Animated, Platform, Dimensions, Pressable } from 'react-native';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');

export default function Journey() {
    const router = useRouter();

    // Animations
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(50)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
            Animated.timing(slideAnim, { toValue: 0, duration: 800, useNativeDriver: true })
        ]).start();
    }, [fadeAnim, slideAnim]);

    return (
        <View style={styles.container}>
            {/* Header Navigation */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <Pressable onPress={() => router.push('/')}>
                        <Text style={styles.logo}>[🌱] FORME</Text>
                    </Pressable>
                </View>
                {Platform.OS === 'web' && width > 768 && (
                    <View style={styles.navLinks}>
                        <Pressable onPress={() => router.push('/')}>
                            <Text style={styles.navLink}>RETURN TO SENSOR</Text>
                        </Pressable>
                    </View>
                )}
                <View style={styles.headerRight}>
                    <Pressable style={styles.actionBtn} onPress={() => router.push('/')}>
                        <Text style={styles.actionText}>INITIATE SYSTEM</Text>
                    </Pressable>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>

                {/* Intro Hero Section */}
                <Animated.View style={[styles.heroBlock, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
                    <Text style={styles.heroPreText}>T H E   3 R D   E Y E</Text>
                    <Text style={styles.mainTitle}>인간의 시각을 뛰어넘어,</Text>
                    <Text style={styles.mainTitle}>당신이 보지 못하는 것을 봅니다.</Text>

                    <Text style={styles.heroDescMain}>
                        우리의 식탁은 겉보기엔 화려하고 건강해 보일지 모릅니다. 하지만 눈에 보이는 신선함 이면에 숨겨진 '과잉 탄수화물', '결핍된 미네랄', '조작된 칼로리'를 우리 육안으로는 결코 판별할 수 없습니다. FORME는 단순한 바코드 스캐너나 식단 기록 앱이 아닙니다.
                    </Text>
                    <Text style={styles.heroDescSub}>
                        우리는 세상을 데이터로 읽어내는 의료급 AI 인지 시스템, 즉 당신의 **'제 3의 눈(The 3rd Eye)'**입니다.
                        FORME 렌즈를 들이대는 순간, 당신의 식자재는 수천 개의 분자 데이터로 해독되며, 마침내 내 몸에 완벽히 들어맞는 생명 유지의 퍼즐 조각으로 변모합니다.
                        당신이 먹는 것이 곧 당신이 되도록(You are what you eat), FORME가 투명하고 정확한 데이터 리포트로 당신의 건강 패러다임을 혁신합니다.
                    </Text>
                </Animated.View>

                {/* Section 1: Nutritional Pattern Visualization */}
                <View style={styles.sectionRow}>
                    <View style={styles.sectionVisual}>
                        <View style={styles.pseudoGraph}>
                            <View style={[styles.bar, { height: '30%' }]} />
                            <View style={[styles.bar, { height: '80%', backgroundColor: '#F59E0B' }]} />
                            <View style={[styles.bar, { height: '50%' }]} />
                            <View style={[styles.bar, { height: '100%', backgroundColor: '#10B981' }]} />
                            <View style={[styles.bar, { height: '60%' }]} />
                            <View style={[styles.bar, { height: '40%' }]} />
                        </View>
                        <View style={styles.chartAxis}>
                            <Text style={styles.axisText}>MON</Text>
                            <Text style={styles.axisText}>TUE</Text>
                            <Text style={styles.axisText}>WED</Text>
                            <Text style={styles.axisText}>THU</Text>
                            <Text style={styles.axisText}>FRI</Text>
                            <Text style={styles.axisText}>SAT</Text>
                        </View>
                    </View>

                    <View style={styles.sectionText}>
                        <Text style={styles.sectionSub}>[ Phase 01: Tracking ]</Text>
                        <Text style={styles.sectionTitle}>누적 영양 패턴 평가</Text>
                        <Text style={styles.sectionHighlight}>"어제 먹은 샐러드가 과연 오늘 내 몸에 충분했을까요?"</Text>
                        <Text style={styles.sectionDesc}>
                            건강한 식단 관리는 하루아침의 결심으로 완성되지 않습니다. 중요한 것은 '지속 가능성'과 '누적된 패턴'입니다.
                            FORME 어플리케이션을 통해 매일 식자재를 스캔하면, 당신의 데이터는 단순한 텍스트 기록이 아니라 시계열 그래프로 살아 숨 쉬게 됩니다.
                            {'\n\n'}
                            주간(Weekly), 월간(Monthly), 나아가 연간(Yearly) 단위로 축적된 데이터 베이스는 당신의 섭취 사이클을 완벽히 분석합니다.
                            평일 오후만 되면 쏟아지는 만성 피로의 원인이 수요일마다 결핍되는 비타민B군 때문은 아닌지, 혹은 지난달 대비 당류 섭취량이 15% 기하급수적으로 늘고 있지는 않은지, 직관적인 대시보드가 명확한 해답을 제시합니다.
                        </Text>
                    </View>
                </View>

                {/* Section 2: Epidemiological Analysis */}
                <View style={[styles.sectionRow, width > 768 && { flexDirection: 'row-reverse' }]}>
                    <View style={styles.sectionVisual}>
                        <View style={styles.pseudoRadar}>
                            <View style={[styles.radarCircle, { width: 220, height: 220 }]} />
                            <View style={[styles.radarCircle, { width: 140, height: 140 }]} />
                            <View style={[styles.radarCircle, { width: 60, height: 60 }]} />
                            <View style={[styles.centerCrossHorizontal, { width: 260 }]} />
                            <View style={[styles.centerCrossVertical, { height: 260 }]} />
                            <View style={styles.radarPolygon} />

                            {/* Labels for Radar */}
                            <Text style={[styles.radarLabel, { top: 0, left: 110 }]}>Na</Text>
                            <Text style={[styles.radarLabel, { bottom: 0, left: 110 }]}>Fat</Text>
                            <Text style={[styles.radarLabel, { top: 110, right: 0 }]}>Sug</Text>
                            <Text style={[styles.radarLabel, { top: 110, left: 0 }]}>Pro</Text>
                        </View>
                    </View>

                    <View style={[styles.sectionText, width > 768 && { paddingLeft: 60, paddingRight: 0 }]}>
                        <Text style={styles.sectionSub}>[ Phase 02: Prediction ]</Text>
                        <Text style={styles.sectionTitle}>역학 조사 및 미래 건강 예측</Text>
                        <Text style={styles.sectionHighlight}>"현재의 식습관이 5년 뒤 나의 간수치를 결정합니다."</Text>
                        <Text style={styles.sectionDesc}>
                            FORME는 한 발 더 나아가 의학적 역학 조사(Epidemiology) 분석 기법을 식단 관리에 도입합니다.
                            나트륨이나 나쁜 콜레스테롤이 듬뿍 담긴 음식을 몇 달간 지속적으로 섭취했다면, 당장의 체중 변화가 없더라도 신체의 대사 균형은 이미 무너지고 있을 확률이 높습니다.
                            {'\n\n'}
                            수만 건의 의학 리서치 논문과 임상 데이터를 바탕으로, 당신의 누적 식단 데이터를 대조합니다.
                            이를 통해 당뇨, 고지혈증, 대사증후군 등 특정 질환으로 발전할 수 있는 숨겨진 '리스크 스코어(위험 지수)'를 계산해 냅니다.
                            방치하면 질병이 될 수 있는 식습관의 사각지대를 다각도의 레이더 차트 프로파일링을 통해 병원에 가기 전, 식탁 위에서 사전에 경고하고 차단합니다.
                        </Text>
                    </View>
                </View>

                {/* Section 3: Recommended Paradigm (Balancing) */}
                <View style={styles.sectionFeature}>
                    <Text style={styles.sectionSubCenter}>[ Phase 03: Action ]</Text>
                    <Text style={styles.sectionTitleCenter}>당신만을 위한 처방 : 절대 균형 큐레이션</Text>
                    <Text style={styles.sectionHighlightCenter}>"무엇을 먹지 말아야 할지가 아니라, 무엇을 '더' 먹어야 할지를 알려줍니다."</Text>
                    <Text style={styles.sectionDescCenter}>
                        위협을 경고하는 것에서 멈춘다면 진정한 인공지능이 아닙니다. FORME의 최종 목적지는 당신의 '건강 회복'입니다.
                        앞선 역학 데이터 분석을 바탕으로, 현재 내 몸에 가장 결핍된 영양소를 채워줄 수 있는 시판 식자재를 즉문즉답형으로 큐레이팅합니다.
                        당신이 마트에 서서 렌즈를 들이밀었을 때, 시스템은 결핍을 채워줄 제품에는 밝은 녹색의 "PASS(적합)" 혹은 골드빛의 "BUY(구매 추천)" 사인을 보냅니다. 세상 모든 마트가 오직 나만을 위한 맞춤형 약국으로 변하는 순간입니다.
                    </Text>

                    <View style={styles.cardGrid}>
                        <View style={styles.detailCard}>
                            <View style={styles.cardHeader}>
                                <Text style={styles.detailCardStatus}>[ DEFICIENT ]</Text>
                                <View style={[styles.statusDot, { backgroundColor: '#EF4444' }]} />
                            </View>
                            <Text style={styles.detailCardTitle}>장내 유익균 & 식이섬유</Text>
                            <Text style={styles.detailCardDesc}>최근 2주간 가공식품 위주의 섭취로 장내 마이크로바이옴 불균형이 감지되었습니다. 소화 불량 및 면역력 저하가 우려됩니다.</Text>
                            <Text style={styles.detailCardAction}>+ TODAY'S PICK : 그릭 요거트, 치아씨드</Text>
                        </View>

                        <View style={[styles.detailCard, { borderColor: '#10B981', backgroundColor: 'rgba(16,185,129,0.03)' }]}>
                            <View style={styles.cardHeader}>
                                <Text style={[styles.detailCardStatus, { color: '#10B981' }]}>[ SUFFICIENT ]</Text>
                                <View style={[styles.statusDot, { backgroundColor: '#10B981' }]} />
                            </View>
                            <Text style={[styles.detailCardTitle, { color: '#111827' }]}>근합성 단백질</Text>
                            <Text style={styles.detailCardDesc}>목표 체중 대비 권장 단백질량을 110% 훌륭하게 달성 중입니다. 닭가슴살 외에도 식물성 단백질과의 교차 섭취를 추천합니다.</Text>
                            <Text style={[styles.detailCardAction, { color: '#10B981' }]}>+ GOOD BALANCE : 병아리콩 샐러드</Text>
                        </View>

                        <View style={styles.detailCard}>
                            <View style={styles.cardHeader}>
                                <Text style={[styles.detailCardStatus, { color: '#F59E0B' }]}>[ WARNING ]</Text>
                                <View style={[styles.statusDot, { backgroundColor: '#F59E0B' }]} />
                            </View>
                            <Text style={styles.detailCardTitle}>정제 탄수화물 초과</Text>
                            <Text style={styles.detailCardDesc}>혈당을 급격히 끌어올리는 백미/밀가루류의 비중이 70%를 넘어섰습니다. 식후 급격한 공복감과 혈당 스파이크가 발생 중일 수 있습니다.</Text>
                            <Text style={[styles.detailCardAction, { color: '#F59E0B' }]}>- ACTION : 정제당 섭취 30% 감축 요망</Text>
                        </View>
                    </View>
                </View>

                {/* Section 4: Future Vision - Prescription Fusion */}
                <View style={styles.sectionRow}>
                    <View style={[styles.sectionVisual, { backgroundColor: '#111827' }]}>
                        <View style={styles.terminalMock}>
                            <Text style={styles.termTextGreen}>{'>'} UPLOADING MEDICAL DIAGNOSIS...</Text>
                            <Text style={styles.termTextWhite}>{'>'} ANALYZING PRESCRIPTION: OMEPERAZOLE, MAGNESIUM</Text>
                            <Text style={styles.termTextWhite}>{'>'} DIAGNOSIS CONTEXT: GASTRIC ULCER & ACID REFLUX</Text>
                            <Text style={styles.termTextYellow}>{'>'} [WARNING] AVOID: CAFFEINE, SPICY FOOD, CITRUS</Text>
                            <Text style={styles.termTextGreen}>{'>'} INITIATING HEALING RECIPE ENGINE...</Text>
                            <Text style={styles.termTextWhite}>{'>'} MATCHED 12 SOOTHING INGREDIENTS FROM MARKET</Text>
                        </View>
                    </View>

                    <View style={[styles.sectionText, { paddingRight: 0, paddingLeft: width > 768 ? 60 : 0 }]}>
                        <Text style={styles.sectionSub}>[ Future Vision: MEDICAL FUSION ]</Text>
                        <Text style={styles.sectionTitle}>약국을 넘어선 치유의 밥상</Text>
                        <Text style={styles.sectionHighlight}>"병원 처방전이 오늘의 저녁 레시피로 번역됩니다."</Text>
                        <Text style={styles.sectionDesc}>
                            질병 데이터는 병원 서랍이나 약국 봉투 안에만 갇혀 있어선 안 됩니다. FORME가 그리는 미래 비전은 '융합'입니다.
                            {'\n\n'}
                            스마트폰 카메라로 병원에서 받아온 진단서나 처방전을 스캔해보세요. FORME AI는 즉시 처방된 약물의 부작용, 금기 식품, 그리고 병증 회복에 도움을 주는 기능성 성분을 식별해 냅니다.
                            만약 위궤양 약을 처방받았다면 시스템은 위점막 보호를 돕는 양배추 요리 레시피를 제안하고, 카페인이나 맵고 짠 식재료 앞에서는 경고 알람을 울립니다.
                            {'\n\n'}
                            의학의 영역과 일상의 식사가 하나로 연결되어, 궁극적으로 냉장고가 곧 당신을 치유하는 진료실이 되는 시대. FORME가 이끄는 '데이터 기반 영양 혁명'의 종착지입니다.
                        </Text>
                    </View>
                </View>

                <View style={styles.footer}>
                    <Text style={styles.footerText}>FORME VISION LAB © 2026. THE MEDICAL-GRADE AI EYE.</Text>
                </View>

            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        ...(Platform.OS === 'web' && { cursor: 'default' })
    },
    contentContainer: {
        paddingBottom: 0,
    },

    // Header
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 24,
        borderBottomWidth: 1.5,
        borderColor: '#E2E8F0',
    },
    headerLeft: { flexDirection: 'row', alignItems: 'center' },
    logo: { color: '#111827', fontSize: 20, fontWeight: '900', letterSpacing: 2 },
    navLinks: { flexDirection: 'row', gap: 32 },
    navLink: { color: '#6B7280', fontSize: 12, fontWeight: '700', letterSpacing: 1.5 },
    headerRight: { flexDirection: 'row', alignItems: 'center', gap: 24 },
    actionBtn: { backgroundColor: '#111827', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 4 },
    actionText: { color: '#ffffff', fontSize: 12, fontWeight: '800', letterSpacing: 1.5 },

    // Intro Hero Typography
    heroBlock: {
        paddingTop: 120,
        paddingBottom: 100,
        paddingHorizontal: width > 768 ? 60 : 20,
        alignItems: 'center',
        borderBottomWidth: 1.5,
        borderColor: '#E2E8F0',
        backgroundColor: '#F7F9FC',
    },
    heroPreText: {
        color: '#10B981',
        fontSize: 14,
        fontWeight: '900',
        letterSpacing: 20,
        marginBottom: 40,
        textAlign: 'center',
        ...(Platform.OS === 'web' && { whiteSpace: 'nowrap' })
    },
    mainTitle: {
        color: '#111827',
        fontSize: width > 768 ? 48 : 28,
        fontWeight: '900',
        letterSpacing: -1,
        lineHeight: width > 768 ? 64 : 40,
        textAlign: 'center',
    },
    heroDescMain: {
        marginTop: 40,
        color: '#111827',
        fontSize: width > 768 ? 18 : 16,
        lineHeight: 32,
        textAlign: 'center',
        maxWidth: 900,
        fontWeight: '700',
    },
    heroDescSub: {
        marginTop: 20,
        color: '#6B7280',
        fontSize: width > 768 ? 16 : 14,
        lineHeight: 28,
        textAlign: 'center',
        maxWidth: 900,
        fontWeight: '400',
    },

    // Abstract Sections
    sectionRow: {
        flexDirection: width > 768 ? 'row' : 'column',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 100,
        paddingHorizontal: width > 768 ? 60 : 24,
        borderBottomWidth: 1.5,
        borderColor: '#E2E8F0',
    },
    sectionText: {
        flex: 1,
        paddingRight: width > 768 ? 60 : 0,
        marginTop: width > 768 ? 0 : 40,
    },
    sectionSub: {
        color: '#10B981',
        fontSize: 12,
        fontWeight: '900',
        letterSpacing: 4,
        marginBottom: 16,
    },
    sectionTitle: {
        color: '#111827',
        fontSize: width > 768 ? 32 : 24,
        fontWeight: '900',
        letterSpacing: -1,
        marginBottom: 16,
    },
    sectionHighlight: {
        color: '#444444',
        fontSize: 16,
        fontWeight: '700',
        fontStyle: 'italic',
        marginBottom: 24,
        borderLeftWidth: 4,
        borderColor: '#10B981',
        paddingLeft: 12,
    },
    sectionDesc: {
        color: '#4B5563',
        fontSize: 16,
        lineHeight: 28,
        fontWeight: '400',
    },

    sectionVisual: {
        flex: 1,
        width: '100%',
        minHeight: 400,
        backgroundColor: '#F9FAFB',
        borderWidth: 1.5,
        borderColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },

    // Pseudo Bar Graph
    pseudoGraph: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        width: '80%',
        height: 240,
        borderBottomWidth: 1.5,
        borderColor: '#D1D5DB',
        paddingBottom: 2,
    },
    bar: {
        width: 24,
        backgroundColor: '#D1D5DB',
        borderRadius: 2,
    },
    chartAxis: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '80%',
        marginTop: 12,
    },
    axisText: {
        color: '#9CA3AF',
        fontSize: 10,
        fontWeight: '700',
    },

    // Pseudo Radar Art
    pseudoRadar: {
        position: 'relative',
        width: 300,
        height: 300,
        justifyContent: 'center',
        alignItems: 'center',
    },
    radarCircle: {
        position: 'absolute',
        borderRadius: 200,
        borderWidth: 1.5,
        borderColor: '#D1D5DB',
        borderStyle: 'dashed',
    },
    centerCrossHorizontal: {
        position: 'absolute',
        height: 1.5,
        backgroundColor: 'rgba(209, 213, 219, 0.8)',
    },
    centerCrossVertical: {
        position: 'absolute',
        width: 1.5,
        backgroundColor: 'rgba(209, 213, 219, 0.8)',
    },
    radarPolygon: {
        position: 'absolute',
        width: 180,
        height: 140,
        backgroundColor: 'rgba(16, 185, 129, 0.15)',
        borderWidth: 2,
        borderColor: '#10B981',
        transform: [{ rotate: '30deg' }, { skewX: '10deg' }]
    },
    radarLabel: {
        position: 'absolute',
        color: '#6B7280',
        fontSize: 12,
        fontWeight: '800',
        backgroundColor: '#F9FAFB',
        padding: 4,
    },

    // Centered Feature Area
    sectionFeature: {
        paddingVertical: 100,
        paddingHorizontal: width > 768 ? 60 : 20,
        alignItems: 'center',
        borderBottomWidth: 1.5,
        borderColor: '#E2E8F0',
        backgroundColor: '#FFFFFF',
    },
    sectionSubCenter: {
        color: '#10B981',
        fontSize: 12,
        fontWeight: '900',
        letterSpacing: 4,
        marginBottom: 16,
        textAlign: 'center',
    },
    sectionTitleCenter: {
        color: '#111827',
        fontSize: width > 768 ? 32 : 24,
        fontWeight: '900',
        letterSpacing: -1,
        marginBottom: 20,
        textAlign: 'center',
    },
    sectionHighlightCenter: {
        color: '#444444',
        fontSize: 16,
        fontWeight: '700',
        fontStyle: 'italic',
        marginBottom: 24,
        textAlign: 'center',
    },
    sectionDescCenter: {
        color: '#4B5563',
        fontSize: 16,
        lineHeight: 28,
        textAlign: 'center',
        maxWidth: 800,
        marginBottom: 60,
    },
    cardGrid: {
        flexDirection: width > 768 ? 'row' : 'column',
        gap: 24,
        width: '100%',
        maxWidth: 1200,
    },
    detailCard: {
        flex: 1,
        padding: 32,
        borderWidth: 1.5,
        borderColor: '#E2E8F0',
        backgroundColor: '#F9FAFB',
        borderRadius: 8,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    detailCardStatus: {
        color: '#6B7280',
        fontSize: 12,
        fontWeight: '900',
        letterSpacing: 2,
    },
    detailCardTitle: {
        color: '#111827',
        fontSize: 20,
        fontWeight: '900',
        marginBottom: 16,
    },
    detailCardDesc: {
        color: '#4B5563',
        fontSize: 14,
        lineHeight: 24,
        marginBottom: 32,
        flex: 1,
    },
    detailCardAction: {
        color: '#111827',
        fontSize: 12,
        fontWeight: '800',
        letterSpacing: 1,
        marginTop: 'auto',
    },

    // Terminal Mock (RX)
    terminalMock: {
        width: '100%',
        height: '100%',
        padding: 32,
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
    },
    termTextGreen: { color: '#10B981', fontFamily: Platform.OS === 'web' ? 'monospace' : 'System', fontSize: 13, marginBottom: 12, lineHeight: 20 },
    termTextWhite: { color: '#D1D5DB', fontFamily: Platform.OS === 'web' ? 'monospace' : 'System', fontSize: 13, marginBottom: 12, lineHeight: 20 },
    termTextYellow: { color: '#F59E0B', fontFamily: Platform.OS === 'web' ? 'monospace' : 'System', fontSize: 13, marginBottom: 12, lineHeight: 20 },

    footer: {
        alignItems: 'center',
        paddingVertical: 50,
        backgroundColor: '#F7F9FC',
    },
    footerText: { color: '#9CA3AF', fontSize: 10, letterSpacing: 2 },
});
