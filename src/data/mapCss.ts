// CSS extracted from working map-v2.html (no @charset, no body rules)
export const MAP_CSS = `/* Style Config START */
:root {
	--map-background-color: #aae6f1;
	--map-background-color-grayscale: #e5e5e5;
	--map-background-color-grayscale-mainland: #dcddde;
	--map-line-color-null: #fff;
	--map-line-color-ael: #0d8a8d;
	--map-line-color-ael-gray: #585858;
	--map-line-color-drl: #fb71b5;
	--map-line-color-drl-gray: #cdcdcd;
	--map-line-color-eal: #55c3ec;
	--map-line-color-eal-gray: #c6c6c6;
	--map-line-color-isl: #0082ca;
	--map-line-color-isl-gray: #959595;
	--map-line-color-ktl: #1ab04d;
	--map-line-color-ktl-gray: #ababab;
	--map-line-color-lrl: #e0a828;
	--map-line-color-sil: #c6cd3c;
	--map-line-color-sil-gray: #c9c9c9;
	--map-line-color-tcl: #ff913f;
	--map-line-color-tcl-gray: #b0b0b0;
	--map-line-color-tml: #9a2d11;
	--map-line-color-tml-gray: #6c6c6c;
	--map-line-color-tkl: #6a43a3;
	--map-line-color-tkl-gray: #868686;
	--map-line-color-twl: #ff2e17;
	--map-line-color-twl-gray: #a9a9a9;
	--map-line-unselected-color: #ababab;
	--map-line-unselected-dasharray: 20, 15;
	--map-station-background-color: #fff;
	--map-station-basic-width: 10px;
	--map-station-border-color: #002443;
	--map-station-stroke-width: 4;
	--map-station-opacity: 1;
	--map-station-hightlight: #f5d000;
	--map-station-ex-2: calc(48px / 3.2);
	--map-station-ex-4: calc(81px / 3.2);
	--map-station-interchange-icon-offset: 21px;
}
/* Style Config END */

/*.mapContainer {position:relative; margin:0 auto; width:1180px;top:-860px; z-index:-1;}*/
#map_viewPort{
	position:absolute;
	width:1200px;
	height:1780px;
	/*border:1px solid black;*/
}

#dragArea {
	position:absolute;
	width:1180px;
	height:calc(710px + 73px);
	/*border:1px solid red;*/
}

/*
.point .placepoint {
	display: block;
}
.point .highPoint{
	top: -3px;
	left: -3px;
}
.placepoint {
	display: none;
	width: 1px;
	height: 1px;
	background-color: red;
	position: absolute;
	}
	.placepoint p {
		width: 2px;
		height: 2px;
		position: relative;
		}
		.placepoint p span {
			display: block;
			position: absolute;
			background-repeat: no-repeat;
			z-index:10;
		}
	.point_begin p span {
		width: 17px;
		height: 24px;
		top: -23px;
		left: -8px;
		background-image: url('/share/customer/jp/assets/images/point_begin.png');
	}
	.point_begin,
	.point_terminal {
			top: 5px;
			left: 5px;
		}
	.point_terminal p span {
		width: 17px;
		height: 24px;
		top: -23px;
		left: -8px;
		background-image: url('/share/customer/jp/assets/images/point_terminal.png');
	}
	.transfer_top p span {
		width: 32px;
		height: 40px;
		top: 0px;
		left: -13px;
		background-image: url('/share/customer/jp/assets/images/transfer_top.png');
	}
	.transfer_bottom p span {
		width: 32px;
		height: 40px;
		top: -39px;
		left: -18px;
		background-image: url('/share/customer/jp/assets/images/transfer_bottom.png');
	}
	.transfer_left p span {
		width: 38px;
		height: 32px;
		top: -16px;
		left: 4px;
		background-image: url('/share/customer/jp/assets/images/transfer_left.png');
	}
	.transfer_right p span {
		width: 38px;
		height: 32px;
		top: -20px;
		left: -37px;
		background-image: url('/share/customer/jp/assets/images/transfer_right.png');
	}

	#p1 .transfer_right p span {top: -17px;}
	#p6 .transfer_right p span, #p16 .transfer_right p span {top: -22px;}
	#p8 .transfer_bottom p span {left: -20px;}
	#p21 .transfer_right p span, #p53 .transfer_right p span, #p518 .transfer_right p span,
		#p519 .transfer_right p span, #p523 .transfer_right p span , #p582 .transfer_right p span
			{top: -17px;}
	#p67 .transfer_bottom p span {left: -15px;}
	#p31 .transfer_bottom p span, #p32 .transfer_bottom p span {left: -19px;}
	#p48 .transfer_right p span{top: -17px;}
	#p54 .transfer_left p span{left: 7px;}
	#p569 .transfer_bottom p span{left: -15px;}
	#p510 .transfer_bottom p span{top: -32px;}
	#p529 .transfer_bottom p span{left:-14px; top:-41px;}
	#p564 .transfer_right p span{left:-40px; top:-16px;}
	#p536 .transfer_bottom p span{top:-42px; left: -14px;}
	#p538 .transfer_left p span{left: 8px;}
*/


/* css override */
.jptopbotton ul.fixed{
	margin-right: 50px;
}
.fare-calc-inner .jptopbotton ul.fixed {
	margin-right: 84px;
}
/* css mapcontrol */
.mapcontrol {
		position: absolute;
		top: 60px;
		right: 10px;
	}
	ul.mapcontrol li {
		float: none;
		margin-bottom: 2px;
	}
	.fare-calc-inner ul.mapcontrol li {
		float: left;
	}
	.mapcontrol .system-map-switch{
		width: 40px;
		height: 40px;
		cursor: pointer;
	}
	.mapcontrol .system-map-switch[data-target-map="mtr"] {
			background: url('/share/customer/jp/assets/images/icon/systemmap-switch-icons-mtr.png') no-repeat left center;
		}

		.mapcontrol .system-map-switch[data-target-map="mtr"].selected{
				background: url('/share/customer/jp/assets/images/icon/systemmap-switch-icons-mtr-selected.png') no-repeat left center;
				box-shadow: 2px 2px 5px rgba(0, 0, 0, 0.6);
			}

	.mapcontrol .system-map-switch[data-target-map="lr"]{
			background: url('/share/customer/jp/assets/images/icon/systemmap-switch-icons-lr.png') no-repeat left center;
		}

		.mapcontrol .system-map-switch[data-target-map="lr"].selected{
				background: url('/share/customer/jp/assets/images/icon/systemmap-switch-icons-lr-selected.png') no-repeat left center;
				box-shadow: 2px 2px 5px rgba(0, 0, 0, 0.6);
			}


/* SVG Version START */
.grayScale1 {
	filter: grayscale(1);
}
.grayScale1BGC {
	background-color: var(--map-background-color-grayscale);
}
.jpcontentmap .jsMap[data-map="mtr"] {
	background-color: var(--map-background-color);
}
.jpcontentmap .svgFullMap {
	position: relative;
	z-index: 1;
	width: 100%;
	height: 100%;
	user-select: none;
}
.jpcontentmap .svgFullMap > section {
	position: absolute;
	z-index: 1;
	left: 0;
	top: 0;
	width: 100%;
	height: 100%;
	user-select: none;
}
.jpcontentmap .svgFullMap > section.svgLand.grayScale1 {
	background-color: var(--map-background-color-grayscale-mainland);
}
.jpcontentmap .svgFullMap > section.svgLand.grayScale1 > svg > g#Mainland > path {
	fill: var(--map-background-color-grayscale-mainland);
}
.jpcontentmap .svgFullMap > section.svgLR {
	width: 73px;
	left: 90px;
	top: 29px;
}
.jpcontentmap .svgFullMap > section.svgWRL {
	width: 193px;
	left: 297px;
	top: 0;
}
.jpcontentmap .svgFullMap > section.elements > svg > path {
	stroke: var(--map-station-border-color);
	stroke-width: var(--map-station-stroke-width);
}
.jpcontentmap .svgFullMap > section.elements > .XHRl {
	width: 60px;
	height: 2px;
	position: absolute;
	left: calc(1490px / 3.5);
	top: calc(1467px / 3.5 + 4px);
}
.jpcontentmap .svgFullMap > section.elements > .XHRr {
	width: 52px;
	height: 2px;
	position: absolute;
	left: calc(1705px / 3.5);
	top: calc(1467px / 3.5 + 4px);
}
.jpcontentmap .svgFullMap > section.elements > .ETST {
	width: 23px;
	height: 26px;
	position: absolute;
	left: calc(2085px / 3.5 + 5px);
	top: calc(1493px / 3.5 + 3px);
}
.jpcontentmap .svgFullMap > section.elements > .HKnCentral {
	width: 2px;
	height: 6px;
	position: absolute;
	left: calc(1785px / 3.5 + 1px);
	top: calc(1770px / 3.5 + 1px);
}
.jpcontentmap .svgFullMap > section.elements > .XHR.dotted > path {
	stroke-dasharray: 4, 2;
}
.jpcontentmap .svgFullMap > section.elements > .ETST.dotted > path {
	stroke-dasharray: 7, 4;
}
.jpcontentmap section.svgStationName {
	width: 100%;
	position: absolute;
	left: 0;
	top: 0;
	z-index: 3;
}
.jpcontentmap .systemMap--points,
.jpcontentmap .systemMap--lines {
	box-sizing: border-box;
	width: 100%;
	height: 100%;
	position: absolute;
	left: 0;
	top: 0;
	z-index: 2;
}
.jpcontentmap .systemMap--points .stationPoint.pointer {
	cursor: pointer;
}
.jpcontentmap .systemMap--points .stationPoint,
.jpcontentmap .systemMap--points .stationPoint__basic {
	display: block;
	width: var(--map-station-basic-width);
	padding-top: var(--map-station-basic-width);
}
.jpcontentmap .systemMap--points .stationPoint__exchange2 {
	height: var(--map-station-ex-2);
}
.jpcontentmap .systemMap--points .stationPoint__exchange4 {
	height: var(--map-station-ex-4);
}
.jpcontentmap .systemMap--points .stationPoint__exchange2.svgMarginRightP1 svg,
.jpcontentmap .systemMap--points .stationPoint__exchange4 .svgMarginRightP1 svg {
	margin-right: 1px;
}
.jpcontentmap .systemMap--points .stationPoint.rotate45n > svg {
	transform: rotate(-45deg)
}
.jpcontentmap .systemMap--points .stationPoint.rotate90n > svg {
	transform: rotate(-90deg)
}
.jpcontentmap .systemMap--points .stationPoint > svg {
	opacity: var(--map-station-opacity);
	position: absolute;
	left: 0;
	top: 0;
}
.jpcontentmap .systemMap--points .stationPoint > svg > path {
	stroke: var(--map-station-border-color);
	stroke-width: var(--map-station-stroke-width);
}
.jpcontentmap .systemMap--points .stationPoint > svg > path.ex {
	stroke-width: 0;
}
.jpcontentmap .systemMap--points .stationPoint > svg > path:not(.ex) {
	fill: var(--map-station-background-color);
}
.jpcontentmap .systemMap--points .stationPoint > svg > path.ex.colorNull {
	fill: var(--map-line-color-null);
}
.jpcontentmap .systemMap--points .stationPoint > svg > path.ex.colorAEL {
	fill: var(--map-line-color-ael);
}
.jpcontentmap .systemMap--points .stationPoint > svg > path.ex.colorDRL {
	fill: var(--map-line-color-drl);
}
.jpcontentmap .systemMap--points .stationPoint > svg > path.ex.colorEAL {
	fill: var(--map-line-color-eal);
}
.jpcontentmap .systemMap--points .stationPoint > svg > path.ex.colorISL {
	fill: var(--map-line-color-isl);
}
.jpcontentmap .systemMap--points .stationPoint > svg > path.ex.colorKTL {
	fill: var(--map-line-color-ktl);
}
.jpcontentmap .systemMap--points .stationPoint > svg > path.ex.colorLRL {
	fill: var(--map-line-color-lrl);
}
.jpcontentmap .systemMap--points .stationPoint > svg > path.ex.colorSIL {
	fill: var(--map-line-color-sil);
}
.jpcontentmap .systemMap--points .stationPoint > svg > path.ex.colorTCL {
	fill: var(--map-line-color-tcl);
}
.jpcontentmap .systemMap--points .stationPoint > svg > path.ex.colorTML {
	fill: var(--map-line-color-tml);
}
.jpcontentmap .systemMap--points .stationPoint > svg > path.ex.colorTKL {
	fill: var(--map-line-color-tkl);
}
.jpcontentmap .systemMap--points .stationPoint > svg > path.ex.colorTWL {
	fill: var(--map-line-color-twl);
}
.jpcontentmap .systemMap--points .stationPoint.highPointLightOn {
	z-index: 1000!important;
}
.jpcontentmap .systemMap--points .stationPoint.highPointLightOn.interchangeLightOn {
	z-index: 1001!important;
}
.jpcontentmap .systemMap--points .stationPoint.pinBeginLightOn,
.jpcontentmap .systemMap--points .stationPoint.highPointLightOn.pinBeginLightOn,
.jpcontentmap .systemMap--points .stationPoint.pinTerminalLightOn,
.jpcontentmap .systemMap--points .stationPoint.highPointLightOn.pinTerminalLightOn {
	z-index: 1002!important;
}
.jpcontentmap .systemMap--points .stationPoint.highPointLightOn > svg > path:not(.ex),
.jpcontentmap .systemMap--points .stationPoint.highPointLightOn > svg > path:is(.ex.colorNull) {
	fill: var(--map-station-hightlight);
}
.jpcontentmap .systemMap--points .stationPoint.unSelected > svg > path {
	filter: grayscale(1);
}
.jpcontentmap .systemMap--points .stationPoint > .redCrossSvg {
	width: 15px;
	height: 15px;
	position: absolute;
	left: -2px;
	top: -2px;
	z-index: 10;
}
.jpcontentmap .systemMap--points .stationPoint > .placepoint {
	background-color: transparent;
	display: block;
	width: 17px;
	height: 24px;
}
.jpcontentmap .systemMap--points .stationPoint > .placepoint > svg,
.jpcontentmap .systemMap--points .stationPoint > .placepoint > p > span {
	background-image: none;
	position: absolute;
	top: 0;
	left: 0;
}
.jpcontentmap .systemMap--points .stationPoint > .placepoint.point_begin,
.jpcontentmap .systemMap--points .stationPoint > .placepoint.point_terminal {
	position: absolute;
	top: -18px;
	left: -3px;
}
.jpcontentmap .systemMap--points .stationPoint > .placepoint.transferIcon {
	display: block;
	width: 42px;
	height: 42px;
	position: absolute;
	top: -13px;
	left: -16px;
}
.jpcontentmap .systemMap--points .stationPoint > .placepoint.transferIcon > svg {
	width: 100%;
}
.jpcontentmap .systemMap--points .stationPoint > .placepoint.transferLeftSvg > svg {
	left: var(--map-station-interchange-icon-offset);
}
.jpcontentmap .systemMap--points .stationPoint > .placepoint.transferRightSvg > svg {
	left: calc(0px - var(--map-station-interchange-icon-offset));
}
.jpcontentmap .systemMap--points .stationPoint > .placepoint.transferTopSvg > svg {
	top: var(--map-station-interchange-icon-offset);
}
.jpcontentmap .systemMap--points .stationPoint > .placepoint.transferBottomSvg > svg {
	top: calc(0px - var(--map-station-interchange-icon-offset));
}
.jpcontentmap .systemMap--points .stationPoint > .placepoint.transferIcon > svg > path.direction {
	display: none;
}
.jpcontentmap .systemMap--points .stationPoint > .placepoint.transferLeftSvg > svg > path.direction.dirLeft,
.jpcontentmap .systemMap--points .stationPoint > .placepoint.transferRightSvg > svg > path.direction.dirRight,
.jpcontentmap .systemMap--points .stationPoint > .placepoint.transferTopSvg > svg > path.direction.dirTop,
.jpcontentmap .systemMap--points .stationPoint > .placepoint.transferBottomSvg > svg > path.direction.dirBottom {
	display: block;
}

/* LINE */
.mapLine[data-mode="svg"] {
	background-image: none !important;
	overflow: hidden;
	z-index: 2;
}
.mapLine[data-mode="svg"] svg {
	position: absolute;
	left: 0;
	top: 0;
}
.mapLine[data-mode="svg"] svg path {
	fill: none;
	stroke-dasharray: 0,0;
	stroke-width: 16;
}
.mapLine[data-mode="svg"][data-line="wil"] svg path,
.mapLine[data-mode="svg"][data-line="isl"] svg path {
	stroke: var(--map-line-color-isl);
}
.mapLine[data-mode="svg"][data-line="tkl"] svg path {
	stroke: var(--map-line-color-tkl);
}
.mapLine[data-mode="svg"][data-line="ktl"] svg path {
	stroke: var(--map-line-color-ktl);
}
.mapLine[data-mode="svg"][data-line="twl"] svg path {
	stroke: var(--map-line-color-twl);
}
.mapLine[data-mode="svg"][data-line="wrl"] svg path,
.mapLine[data-mode="svg"][data-line="mol"] svg path,
.mapLine[data-mode="svg"][data-line="tml"] svg path {
	stroke: var(--map-line-color-tml);
}
.mapLine[data-mode="svg"][data-line="eal"] svg path {
	stroke: var(--map-line-color-eal);
}
.mapLine[data-mode="svg"][data-line="sil"] svg path {
	stroke: var(--map-line-color-sil);
}
.mapLine[data-mode="svg"][data-line="ael"] svg path {
	stroke: var(--map-line-color-ael);
}
.mapLine[data-mode="svg"][data-line="tcl"] svg path {
	stroke: var(--map-line-color-tcl);
}
.mapLine[data-mode="svg"][data-line="drl"] svg path {
	stroke: var(--map-line-color-drl);
}

/* LINE SPECIAL ISSUES */
.mapLine[data-mode="svg"][data-line="eal"].hrt_l70t71eal svg path,
.mapLine[data-mode="svg"][data-line="eal"].hrt_l68t70eal svg path {
	stroke-dasharray: 15, 10;
}

/* Control */
.mapLine.selected[data-mode="svg"] {
	z-index: 3;
}
.mapLine.haveIssues[data-mode="svg"] svg path {
	stroke-dasharray: var(--map-line-unselected-dasharray);
}
.mapLine.unSelected[data-mode="svg"][data-line="wil"] svg path,
.mapLine.unSelected[data-mode="svg"][data-line="isl"] svg path,
.mapLine.haveIssues[data-mode="svg"][data-line="wil"] svg path,
.mapLine.haveIssues[data-mode="svg"][data-line="isl"] svg path {
	stroke: var(--map-line-color-isl-gray);
}
.mapLine.unSelected[data-mode="svg"][data-line="tkl"] svg path,
.mapLine.haveIssues[data-mode="svg"][data-line="tkl"] svg path {
	stroke: var(--map-line-color-tkl-gray);
}
.mapLine.unSelected[data-mode="svg"][data-line="ktl"] svg path,
.mapLine.haveIssues[data-mode="svg"][data-line="ktl"] svg path {
	stroke: var(--map-line-color-ktl-gray);
}
.mapLine.unSelected[data-mode="svg"][data-line="twl"] svg path,
.mapLine.haveIssues[data-mode="svg"][data-line="twl"] svg path {
	stroke: var(--map-line-color-twl-gray);
}
.mapLine.unSelected[data-mode="svg"][data-line="wrl"] svg path,
.mapLine.unSelected[data-mode="svg"][data-line="mol"] svg path,
.mapLine.unSelected[data-mode="svg"][data-line="tml"] svg path,
.mapLine.haveIssues[data-mode="svg"][data-line="wrl"] svg path,
.mapLine.haveIssues[data-mode="svg"][data-line="mol"] svg path,
.mapLine.haveIssues[data-mode="svg"][data-line="tml"] svg path {
	stroke: var(--map-line-color-tml-gray);
}
.mapLine.unSelected[data-mode="svg"][data-line="eal"] svg path,
.mapLine.haveIssues[data-mode="svg"][data-line="eal"] svg path {
	stroke: var(--map-line-color-eal-gray);
}
.mapLine.unSelected[data-mode="svg"][data-line="sil"] svg path,
.mapLine.haveIssues[data-mode="svg"][data-line="sil"] svg path {
	stroke: var(--map-line-color-sil-gray);
}
.mapLine.unSelected[data-mode="svg"][data-line="ael"] svg path,
.mapLine.haveIssues[data-mode="svg"][data-line="ael"] svg path {
	stroke: var(--map-line-color-ael-gray);
}
.mapLine.unSelected[data-mode="svg"][data-line="tcl"] svg path,
.mapLine.haveIssues[data-mode="svg"][data-line="tcl"] svg path {
	stroke: var(--map-line-color-tcl-gray);
}
.mapLine.unSelected[data-mode="svg"][data-line="drl"] svg path,
.mapLine.haveIssues[data-mode="svg"][data-line="drl"] svg path {
	stroke: var(--map-line-color-drl-gray);
}

/* Racecourse Station Special Handling */

/* Racecourse Station */
.mapLine[data-mode="svg"][data-line="eal"].racecourseSpecialHandling {
	overflow: visible !important;
	z-index: 3!important;
}
.mapLine[data-mode="svg"][data-line="eal"].racecourseSpecialHandling > svg > path {
	stroke: var(--map-line-color-eal) !important;
}
.mapLine[data-mode="svg"][data-line="eal"].racecourseSpecialHandling:before,
.mapLine[data-mode="svg"][data-line="eal"].racecourseSpecialHandling:after {
	background-color: var(--map-line-color-eal-gray);
	box-shadow: -0.03rem -0.01rem 0 0 var(--map-line-color-eal-gray);
	content: '';
	display: none;
	width: 4px;
	height: 12px;
	position: absolute;
}
.mapLine[data-mode="svg"][data-line="eal"].racecourseSpecialHandling:after {
	display: block;
}
/* Below is University <-> Racecourse */
.mapLine[data-mode="svg"][data-line="eal"].racecourseSpecialHandling.hrt_l69t71eal {
	height: 44px !important;
}
.mapLine[data-mode="svg"][data-line="eal"].racecourseSpecialHandling.hrt_l69t71eal:after {
	right: 0;
	bottom: -12px;
}
/* Below is Sha Tin <-> Racecourse */
.mapLine[data-mode="svg"][data-line="eal"].racecourseSpecialHandling.hrt_l68t69eal {
	height: 30px !important;
}
.mapLine[data-mode="svg"][data-line="eal"].racecourseSpecialHandling.hrt_l68t69eal:after {
	box-shadow: -0.04rem 0.01rem 0 0 var(--map-line-color-eal-gray);
	left: 1px;
	top: -0.05rem;
}
/* Below is Fo Tan <-> Racecourse */
.mapLine[data-mode="svg"][data-line="eal"].racecourseSpecialHandling.racecourseSpecialHandlingCase2.hrt_l68t69eal {
	margin-top: 0 !important;
}
.mapLine[data-mode="svg"][data-line="eal"].racecourseSpecialHandling.racecourseSpecialHandlingCase2.hrt_l68t69eal:after {
	content: none;
}

/* Central Station */
#p1.stationPoint {
	z-index: 1002 !important;
}

/* SVG Version END */


/* Overrides */
section.svgStationName { display: none !important; }
.placepoint { display: none !important; background-color: transparent !important; }
#iconRedCrossSvg { display: none !important; }
#dragArea { position: relative !important; width: 1180px; height: 783px; overflow: hidden; background: transparent !important; }
#station_location { background: transparent !important; position: absolute; width: 100%; height: 100%; }
.mapLine { position: absolute !important; }
/* Station dot pointer and interaction */
.stationPoint { cursor: pointer !important; position: absolute !important; }
.stationPoint:hover { filter: brightness(1.4); z-index: 9999 !important; transform: scale(1.5); transform-origin: center center; }
/* SVG inside station dot — position relative to stationPoint, override hardcoded width/height attrs */
.stationPoint > svg { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; height: 100% !important; }
/* Game state overrides */
.stationPoint.guessed-wrong > svg > path { fill: #94a3b8 !important; stroke: #64748b !important; }
.stationPoint.guessed-correct > svg > path:not(.ex) { stroke: #fbbf24 !important; stroke-width: 8 !important; }
.stationPoint.revealed > svg > path { fill: #ef4444 !important; }`;
