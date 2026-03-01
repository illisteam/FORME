import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, Platform, Dimensions, ActivityIndicator } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebaseConfig'; // Firebase DB

const { width, height } = Dimensions.get('window');
const IS_WEB = Platform.OS === 'web';

// [Nutrition DB Prototype] 
// 추후 Firebase Firestore에서 불러올 초개인화 및 전문 식자재/가공식품 영양성분 데이터베이스의 Mock 구조입니다.
const NUTRITION_DB = {
    "apple": { calories: 52, carbs: 14, protein: 0.3, fat: 0.2, category: "RAW FOOD" },
    "orange": { calories: 47, carbs: 12, protein: 0.9, fat: 0.1, category: "RAW FOOD" },
    "banana": { calories: 89, carbs: 23, protein: 1.1, fat: 0.3, category: "RAW FOOD" },
    "bottle": { calories: 0, carbs: 0, protein: 0, fat: 0, category: "LIQUID / BEVERAGE" },

    // [PROCESSED / INSTANT FOODS for OCR Fallback]
    "후렌치파이": { calories: 60, carbs: 9, protein: 0.5, fat: 2.5, category: "PROCESSED SNACK" },
    "coca-cola": { calories: 139, carbs: 39, protein: 0, fat: 0, category: "SODA / BEVERAGE" },
    "코카콜라": { calories: 139, carbs: 39, protein: 0, fat: 0, category: "SODA / BEVERAGE" },
    "milk": { calories: 42, carbs: 5, protein: 3.4, fat: 1, category: "DAIRY" },
    "우유": { calories: 42, carbs: 5, protein: 3.4, fat: 1, category: "DAIRY" },
    "신라면": { calories: 500, carbs: 79, protein: 10, fat: 16, category: "INSTANT NOODLE" },
    "불닭볶음면": { calories: 530, carbs: 85, protein: 12, fat: 16, category: "INSTANT NOODLE" },
    "ramen": { calories: 500, carbs: 80, protein: 10, fat: 15, category: "INSTANT NOODLE" },
    "새우깡": { calories: 450, carbs: 65, protein: 5, fat: 20, category: "PROCESSED SNACK" },
    "포카칩": { calories: 330, carbs: 30, protein: 3, fat: 22, category: "PROCESSED SNACK" },
    "snack": { calories: 400, carbs: 50, protein: 5, fat: 20, category: "PROCESSED SNACK" },
    "햇반": { calories: 310, carbs: 70, protein: 6, fat: 1.5, category: "INSTANT RICE" },
    "스팸": { calories: 340, carbs: 2, protein: 15, fat: 30, category: "PROCESSED MEAT" },
    "spam": { calories: 340, carbs: 2, protein: 15, fat: 30, category: "PROCESSED MEAT" },
    "참치": { calories: 150, carbs: 0, protein: 19, fat: 8, category: "CANNED SEAFOOD" },
    "tuna": { calories: 150, carbs: 0, protein: 19, fat: 8, category: "CANNED SEAFOOD" },
    "제로": { calories: 0, carbs: 0, protein: 0, fat: 0, category: "ZERO CALORIE DIET" },
    "zero": { calories: 0, carbs: 0, protein: 0, fat: 0, category: "ZERO CALORIE DIET" },
};

const getNutritionInfo = (ingredientName) => {
    if (!ingredientName) return null;
    const lowerName = ingredientName.toLowerCase();

    // OCR로 긁어온 문자열 안에 DB 키워드가 있거나, 역으로 DB 키워드 안에 OCR 결과가 들어있는지 유연하게 검사
    const key = Object.keys(NUTRITION_DB).find(k => lowerName.includes(k.toLowerCase()) || k.toLowerCase().includes(lowerName));

    if (key) return NUTRITION_DB[key];
    return { calories: '--', carbs: '--', protein: '--', fat: '--', category: "UNKNOWN CLASS" };
};

export default function FORME_UniversalScanner({ userId }) {
    const [permission, requestPermission] = useCameraPermissions();
    const [isEngineReady, setIsEngineReady] = useState(false);
    const [targetIngredient, setTargetIngredient] = useState(null);
    const [debugMsg, setDebugMsg] = useState('Initializing Scanner...');
    const cameraRef = useRef(null);

    useEffect(() => {
        let isMounted = true;
        const prepareVisionEngine = async () => {
            try {
                setDebugMsg('Connecting to YOLOv8 Engine...');
                // 간단한 Ping으로 Python 백엔드 서버가 켜져 있는지 확인 (CORS 허용됨)
                const res = await fetch('http://localhost:8000/docs', { method: 'HEAD' });
                if (res.ok) {
                    if (isMounted) {
                        setDebugMsg('YOLOv8 Engine Connected. Waiting for camera...');
                        setIsEngineReady(true);
                    }
                } else {
                    throw new Error("API Route unreachable");
                }
            } catch (e) {
                if (isMounted) {
                    setDebugMsg('Vision Engine Offline (Start Python Server)');
                    console.error("Failed to connect to Python backend:", e);
                }
                // 3초 후 재시도
                setTimeout(prepareVisionEngine, 3000);
            }
        };
        prepareVisionEngine();
        return () => { isMounted = false; };
    }, []);

    // 메모이제이션 캡슐화: 동일한 식자재에 대해 초당 수차례씩 DB를 긁는 것을 방지
    const inventoryCache = useRef({});

    const checkInventoryStatus = async (ingredientName) => {
        if (inventoryCache.current[ingredientName]) {
            return inventoryCache.current[ingredientName];
        }

        try {
            const q = query(collection(db, `users/${userId}/inventory`), where("name", "==", ingredientName));

            // Firestore 네트워크 Hang(무한 대기) 방지용 타임아웃 추가
            let dbTimerId;
            const dbTimeout = new Promise((_, reject) => {
                dbTimerId = setTimeout(() => reject(new Error("Firestore Query Timeout")), 2000);
            });
            dbTimeout.catch(() => { }); // Unhandled Promise 방지

            const querySnapshot = await Promise.race([getDocs(q), dbTimeout]);
            clearTimeout(dbTimerId);

            let totalQty = 0;
            querySnapshot.forEach((doc) => { totalQty += doc.data().quantity; });

            if (totalQty >= 2) {
                const result = { status: 'PASS', color: '#10B981', message: 'SUFFICIENT INVENTORY' };
                inventoryCache.current[ingredientName] = result;
                return result;
            } else {
                const result = { status: 'BUY', color: '#F59E0B', message: 'NUTRITION BALANCE REQ.' };
                inventoryCache.current[ingredientName] = result;
                return result;
            }
        } catch (error) {
            console.warn("Inventory Check Failed or Firestore not properly initialized:", error);
            return { status: 'UNKNOWN', color: '#ffffff', message: 'SCANNING...' };
        }
    };



    const historyBuffer = useRef([]); // 최근 N개의 분석 결과(클래스명)를 담는 큐
    const BUFFER_SIZE = 3; // 3개의 프레임 투표 진행 (0.33초 * 3 = 1초간의 합의 도출)
    const isProcessing = useRef(false); // [병목핵심해결] 이전 분석이 안 끝났는데 0.33초마다 계속 쏘는 것 방지

    const handleFrameAnalysis = async () => {
        if (!isEngineReady || !cameraRef.current || isProcessing.current) return;

        isProcessing.current = true;
        let timerId = null;
        let fetchTimeoutId = null; // fetch 타이머도 외부에 정의하여 확실한 정리 보장

        try {
            setDebugMsg(`Capturing Frame... (Buffer: ${historyBuffer.current.length}/${BUFFER_SIZE})`);

            // [브라우저 하드웨어 병목 방어] 카메라가 백그라운드에서 멈추어 프라미스 응답을 주지 않으면 강제 타임아웃(2초) 에러 발생
            const photoPromise = cameraRef.current.takePictureAsync({ base64: true, quality: 0.5 });

            const timeoutPromise = new Promise((_, reject) => {
                timerId = setTimeout(() => reject(new Error("Camera Capture Timeout")), 2000);
            });
            timeoutPromise.catch(() => { }); // Prevent Unhandled Promise Rejection

            const photo = await Promise.race([photoPromise, timeoutPromise]);
            if (!photo || !photo.base64) {
                setDebugMsg('No base64 Output from Camera');
                isProcessing.current = false; // [핵심 수정] 사진 획득 실패 시에도 락을 풀어서 다음 프레임이 돌게 허용
                return;
            }

            const formData = new FormData();
            formData.append('base64_image', photo.base64);

            const fetchController = new AbortController();
            fetchTimeoutId = setTimeout(() => fetchController.abort(), 3000); // 3-second timeout for fetch

            let response;
            try {
                response = await fetch('http://localhost:8000/analyze_frame', {
                    method: 'POST',
                    body: formData,
                    signal: fetchController.signal
                });
            } catch (err) {
                throw new Error(err.name === 'AbortError' ? "Backend Fetch Timeout (3s)" : "Backend Network Error");
            } finally {
                clearTimeout(fetchTimeoutId);
                fetchTimeoutId = null;
            }

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();

            // 1. 결과값 큐에 수집
            let currentDetectedClass = null;
            let currentBox = null;

            if (data.status === 'success' && data.detections && data.detections.length > 0) {
                const topP = data.detections[0];
                currentDetectedClass = topP.class_name;
                currentBox = topP.box;
            }

            // 큐 로직 (최신 값 넣고, 오래된 값 빼기)
            historyBuffer.current.push({ className: currentDetectedClass, box: currentBox });
            if (historyBuffer.current.length > BUFFER_SIZE) {
                historyBuffer.current.shift();
            }

            // 2. 다수결(Consensus) 합의 도출 알고리즘
            const validVotes = historyBuffer.current.filter(item => item.className !== null);

            if (validVotes.length === 0) {
                setDebugMsg('No Objects Detected in recent frames');
                setTargetIngredient(null);
                return;
            }

            // 빈도수 계산
            const frequencyMap = {};
            validVotes.forEach(vote => {
                frequencyMap[vote.className] = (frequencyMap[vote.className] || 0) + 1;
            });

            // 가장 많이 득표한 클래스 찾기
            let majorityClass = null;
            let maxVotes = 0;
            for (const [cls, count] of Object.entries(frequencyMap)) {
                if (count > maxVotes) {
                    maxVotes = count;
                    majorityClass = cls;
                }
            }

            // 3. 최종 결과 결정 (투표수를 충분히 얻었거나, 현재 버퍼 내 최다 득표일 때)
            // 박스 좌표는 다수결 우승 클래스를 찍었던 프레임 중 가장 최근 박스를 사용합니다.
            const representativeVote = validVotes.reverse().find(v => v.className === majorityClass);

            setDebugMsg(`Target: ${majorityClass} (Consensus: ${maxVotes}/${historyBuffer.current.length})`);

            const decision = await checkInventoryStatus(majorityClass);
            const nutrition = getNutritionInfo(majorityClass);

            setTargetIngredient({
                name: majorityClass,
                box: representativeVote ? representativeVote.box : null,
                ...decision,
                nutrition // HUD에 띄울 영양정보 바인딩
            });

        } catch (e) {
            setDebugMsg('Error: ' + (e.message || e));
            console.warn("Frame analysis error:", e.message || e);
        } finally {
            if (timerId) clearTimeout(timerId); // 백그라운드 잉여 타이머 제거
            if (fetchTimeoutId) clearTimeout(fetchTimeoutId);
            isProcessing.current = false; // 분석 락(Lock) 해제
        }
    };

    // 실시간 스캐닝 타이머 (서버 통신 기반 0.33초 즉각 반응)
    useEffect(() => {
        let isActive = true;

        const loop = async () => {
            if (!isActive) return;
            if (isEngineReady && permission?.granted) {
                await handleFrameAnalysis();
            }
            // 이전 요청이 끝난 시점으로부터 333ms 대기 후 다음 요청 수행 (오버랩 완벽 방지)
            if (isActive) setTimeout(loop, 333);
        };

        loop();

        return () => {
            isActive = false; // 언마운트 시 루프 파괴
        };
    }, [isEngineReady, permission]);

    if (!isEngineReady) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#ffffff" />
                <Text style={[styles.text, { marginTop: 16 }]}>Initializing Vision Engine...</Text>
            </View>
        );
    }

    if (!permission) return <View style={styles.container} />;
    if (!permission.granted) {
        return (
            <View style={styles.container}>
                <Text style={styles.text}>FORME 분석을 위해 카메라 권한이 필요합니다.</Text>
                <Text style={styles.button} onPress={requestPermission}>권한 허용하기</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <CameraView
                ref={cameraRef}
                style={styles.camera}
                facing="back"
            >
                <View style={styles.overlay}>
                    <Text style={styles.debugText}>DEBUG: {debugMsg}</Text>
                    {targetIngredient ? (
                        <View style={[
                            styles.targetBracket,
                            { borderColor: targetIngredient.color }
                        ]}>
                            {/* 좌상단 메인 정보 라벨 */}
                            <View style={[styles.labelContainer, { backgroundColor: targetIngredient.color }]}>
                                <Text style={styles.labelText}>
                                    {targetIngredient.status} | {targetIngredient.name.toUpperCase()}
                                </Text>
                            </View>
                            <Text style={[styles.subLabelText, { color: targetIngredient.color }]}>
                                {targetIngredient.message}
                            </Text>
                        </View>
                    ) : (
                        <View style={styles.targetBracketDefault} />
                    )}

                    {/* 하단 영양성분 집중 분석 HUD (Phase 7 - Centralized) */}
                    {targetIngredient && targetIngredient.nutrition && (
                        <View style={styles.hudContainer}>
                            <View style={[styles.hudHeader, { borderBottomColor: targetIngredient.color }]}>
                                <Text style={styles.hudTitle}>
                                    {targetIngredient.name.toUpperCase()} | {targetIngredient.nutrition.category}
                                </Text>
                            </View>
                            <View style={styles.hudContent}>
                                <View style={styles.hudColumn}>
                                    <Text style={styles.hudLabel}>CALORIES</Text>
                                    <Text style={[styles.hudValue, { color: '#fff' }]}>{targetIngredient.nutrition.calories} kcal</Text>
                                </View>
                                <View style={styles.hudDivider} />
                                <View style={styles.hudColumn}>
                                    <Text style={styles.hudLabel}>CARBS</Text>
                                    <Text style={styles.hudValue}>{targetIngredient.nutrition.carbs} g</Text>
                                </View>
                                <View style={styles.hudDivider} />
                                <View style={styles.hudColumn}>
                                    <Text style={styles.hudLabel}>PROTEIN</Text>
                                    <Text style={styles.hudValue}>{targetIngredient.nutrition.protein} g</Text>
                                </View>
                                <View style={styles.hudDivider} />
                                <View style={styles.hudColumn}>
                                    <Text style={styles.hudLabel}>FAT</Text>
                                    <Text style={styles.hudValue}>{targetIngredient.nutrition.fat} g</Text>
                                </View>
                            </View>
                        </View>
                    )}
                </View>
            </CameraView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'transparent',
    },
    loadingContainer: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    camera: {
        flex: 1,
        width: '100%',
        height: '100%',
        ...(IS_WEB && {
            maxHeight: 800,
            alignSelf: 'center',
        }),
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        alignItems: 'center',
        justifyContent: 'center',
    },
    targetBracket: {
        width: width * 0.6,
        height: width * 0.6,
        borderWidth: 1.5,
        borderStyle: 'dashed',
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
    },
    targetBracketDefault: {
        width: width * 0.6,
        height: width * 0.6,
        borderWidth: 1.5,
        borderColor: 'rgba(17, 24, 39, 0.3)',
        borderStyle: 'dashed',
    },
    labelContainer: {
        position: 'absolute',
        top: -24,
        left: -1.5,
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
    labelText: {
        color: '#FFFFFF',
        fontWeight: '800',
        fontSize: 12,
        letterSpacing: 1.2,
    },
    subLabelText: {
        position: 'absolute',
        bottom: -24,
        right: -1.5,
        fontSize: 10,
        fontWeight: '600',
        letterSpacing: 0.5,
    },
    text: {
        color: '#111827',
        fontSize: 14,
        letterSpacing: 1,
    },
    button: {
        color: '#F59E0B',
        fontSize: 14,
        marginTop: 20,
        borderWidth: 1.5,
        borderColor: '#F59E0B',
        padding: 10,
    },
    debugText: {
        position: 'absolute',
        top: 20,
        left: 20,
        color: '#10B981',
        fontSize: 16,
        fontWeight: 'bold',
        backgroundColor: 'rgba(255,255,255,0.8)',
        padding: 8,
        zIndex: 100,
    },
    // Phase 7 Nutritional HUD Styles (Centered Bottom)
    hudContainer: {
        position: 'absolute',
        bottom: 40,
        alignSelf: 'center',
        width: Math.min(width * 0.9, 400),
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderWidth: 1.5,
        borderColor: 'rgba(17, 24, 39, 0.2)',
        padding: 16,
        borderRadius: 4,
        shadowColor: 'rgba(0,0,0,0.1)',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 1,
        shadowRadius: 10,
        elevation: 5,
    },
    hudHeader: {
        borderBottomWidth: 1.5,
        borderBottomColor: 'rgba(17, 24, 39, 0.1)',
        paddingBottom: 8,
        marginBottom: 12,
        alignItems: 'center',
    },
    hudTitle: {
        color: '#111827',
        fontSize: 11,
        fontWeight: '800',
        letterSpacing: 3,
    },
    hudContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    hudColumn: {
        flex: 1,
        alignItems: 'center',
    },
    hudDivider: {
        width: 1.5,
        height: '80%',
        backgroundColor: 'rgba(17, 24, 39, 0.1)',
        marginHorizontal: 8,
    },
    hudLabel: {
        color: '#6B7280',
        fontSize: 10,
        fontWeight: '700',
        letterSpacing: 1.5,
        marginBottom: 4,
    },
    hudValue: {
        color: '#111827',
        fontSize: 14,
        fontWeight: '800',
    }
});
