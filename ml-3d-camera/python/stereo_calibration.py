import numpy as np
import cv2
import json

PATH_TO_WRITE = "stereocamera_test_calib_param.json"

# количество клеток шахматной доски (на напечатанном шаблоне)
CHESSBOARD_DIMENSION = (9, 6)
# размер одного квадратика шахматной доски (на напечатанном шаблоне) в миллиметрах (опционально)
SQUARE_SIZE = 25

images = ["1", "2", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "17", "18", "19", "20", "21", "22", "23", "24", "25", "26", "27",
          "28", "29", "30"]  # если какая-то фотка вышла неудачной - просто удалите ее из списка
rightImages = ["test/90d_calib_right_" + i + ".png" for i in images]
leftImages = ["test/90d_calib_left_" + i + ".png" for i in images]

# критерий остановки поиска углов шахматной доски на субпиксельном уровне
criteria = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 30, 0.001)

# координаты углов шахматной доски на плоскости (в условных единицах): [(0, 0, 0), (1, 0, 0), (2, 0, 0), ..., (8, 5, 0)]
chdim = CHESSBOARD_DIMENSION
objectPoints = np.zeros((chdim[0] * chdim[1], 3), np.float32)
objectPoints[:, :2] = np.mgrid[0:chdim[0], 0:chdim[1]].T.reshape(-1, 2)
objectPoints = objectPoints * SQUARE_SIZE   # переводим в миллиметры

# сюда будем сохранять найденные точки - углы шахматной доски
leftPoints, rightPoints = [], []

# пробегаем по каждому пути до изображения, указанным ранее
for pathLeft, pathRight in zip(leftImages, rightImages):
    # читаем с диска цветные изображения
    leftImageRaw = cv2.imread(pathLeft)
    rightImageRaw = cv2.imread(pathRight)   #

    # переводим их в градации серого
    leftImage = cv2.cvtColor(leftImageRaw, cv2.COLOR_BGR2GRAY)
    rightImage = cv2.cvtColor(rightImageRaw, cv2.COLOR_BGR2GRAY)    #

    # Ищем углы шахматной доски на изображениях
    retLeft, cornersLeft = cv2.findChessboardCorners(
        leftImage, CHESSBOARD_DIMENSION)
    retRight, cornersRight = cv2.findChessboardCorners(
        rightImage, CHESSBOARD_DIMENSION)

    if retLeft and retRight:    # если нашли их и на правом и на левом изображении
        # Уточняем их координаты на субпиксельном уровне
        cornersLeft = cv2.cornerSubPix(
            leftImage, cornersLeft, (10, 10), (-1, -1), criteria)
        cornerRight = cv2.cornerSubPix(
            rightImage, cornersRight, (10, 10), (-1, -1), criteria)

        leftPoints.append(cornersLeft)
        rightPoints.append(cornerRight)

        # выводим результат на экран
        cv2.drawChessboardCorners(
            leftImageRaw, CHESSBOARD_DIMENSION, cornersLeft, retLeft)
        cv2.drawChessboardCorners(
            rightImageRaw, CHESSBOARD_DIMENSION, cornerRight, retRight)
        cv2.imshow("left", leftImageRaw)
        cv2.imshow("right", rightImageRaw)
        cv2.waitKey(50)


# разрешение изображения
imageSize = (leftImage.shape[1], leftImage.shape[0])
imageNum = len(leftPoints)  # количество изображений

# Получаем параметры для левой и правой камер
err, Kl, Dl, Kr, Dr, R, T, E, F = cv2.stereoCalibrate([objectPoints]*imageNum, leftPoints, rightPoints,
                                                      None, None, None, None, imageSize, flags=0)

print('Матрица левой камеры:')
print(Kl)
print('Коэффициенты дисторсии левой камеры:')
print(Dl)
print('Матрица правой камеры:')
print(Kr)
print('Коэффициенты дисторсии правой камеры:')
print(Dr)
print('Матрица поворота одной камеры относительно другой:')
print(R)
print('Вектор перемещения одной камеры относительно другой:')
print(T)
print('Оценка(ошибка) точности найденных параметров:')
print(err)


calibParam = {
    "Kl": Kl.tolist(),
    "Dl": Dl.tolist(),
    "Kr": Kr.tolist(),
    "Dr": Dr.tolist(),
    "R": R.tolist(),
    "T": T.tolist(),
    "imSize": imageSize
}

with open(PATH_TO_WRITE, 'w') as fp:
    # записываем найденные калибровочные параметры в json-файл
    json.dump(calibParam, fp, indent=4)
