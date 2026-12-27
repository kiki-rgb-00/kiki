/*
 * ============================================================
 * 服务分类 配置覆写脚本｜Clash Hako版
 * ============================================================
 * 【简介】
 *
 * 基于Mihomo/部分Clash设计，通过覆写方式重新构建配置中的
 * 策略组、分流规则及 DNS 设置。
 * 脚本直接读取Clash Hako当前选中的所有节点来源，并根据节点名称
 * 自动识别地区，动态生成对应的地区 Auto 策略组。
 * 无需指定机场名称、订阅名称或 proxy-providers，
 * 支持多个节点来源合并使用。
 * ------------------------------------------------------------
 * 【使用说明】
 *
 * 1. 在 Clash 中选择需要使用的配置及节点来源。
 * 2. 添加并启用本覆写脚本。
 * 3. 使用脚本后，进入「工具」-「DNS 查询」，
 *    分别清除 DNS 缓存及 Fake-IP 缓存。
 * 4. 进入「更多」-「VPN」，建议开启「包括所有网络」以及「APNs」
 * 5. 在当前使用的配置中选择「默认规则」。
 * 
 * 【主要功能】
 *
 * 1. 动态节点识别
 *    自动读取当前配置中的全部节点，根据节点名称识别地区，
 *    仅生成实际存在节点的地区 Auto 组。
 *
 * 2. 服务分类管理
 *    为 YouTube、Netflix、Disney+、Emby、Spotify、TikTok、
 *    ChatGPT、Gemini、Claude、Grok、Meta、Telegram、
 *    Microsoft、Google、Apple、iCloud 等服务建立独立策略组。
 *
 * 3. 全局自动与故障切换
 *    PROXY-Gate：统一出口。
 *    All-Nodes：手动选择全部可用节点。
 *    Global-Auto：跨地区自动测速。
 *    Global-Fallback：跨地区故障切换。
 *    APNs-Fallback：Apple Push 地区故障切换。
 *
 * 4. DNS 与网络设置
 *    内置 Fake-IP DNS、国内外 DoH 解析、备用 DNS、
 *    DNS 劫持、TUN 及 IPv6 支持(需要自己开启)
 *
 * 5. 分流规则与规则集
 *    内置常用应用及服务分流规则，使用远程 Rule Providers
 *    加载 少量YAML、大量MRS 等格式的规则集，更新间隔为24小时。
 * ------------------------------------------------------------
 *
 * 【策略组使用】
 *
 * 日常使用：通过 PROXY-Gate 统一选择代理出口。
 * 指定地区：选择对应地区的 Auto 策略组。
 * 全局自动：选择 Global-Auto。
 * 故障切换：选择 Global-Fallback。
 * 手动选节点：通过 All-Nodes 选择具体节点。
 * 直连：选择 DIRECT。
 * ------------------------------------------------------------
 * 【注意事项】
 *
 * 1. 地区 Auto 组根据节点名称识别，需要包含可识别的
 *    国家或地区缩写、英文名称、中文名称或国旗标识。
 *
 * 2. 未识别到节点的地区不会生成对应的 Auto 策略组。
 *
 * 3. Hako 会将当前选中的多个节点来源合并到 config.proxies，
 *    本脚本直接读取合并后的节点池，不依赖任何
 *    proxy-providers 名称。
 *
 * 4. 本脚本会重新构建主要配置项目，包括代理组、规则、
 *    规则集、DNS 及 TUN 设置，对应原有配置项目将被替换。
 *
 * 5. 远程规则集需要能够正常下载和更新，否则可能影响
 *    对应服务的分流效果。
 *
 * 6. 实际使用效果取决于节点质量、网络环境及上游规则集。
 *
 * ============================================================
 * 版本：12-11-2026
 * ============================================================
 */


function main(config) {
  // Hako 当前选中的所有机场节点都会合并到 config.proxies。
  const currentProxies = Array.isArray(config && config.proxies)
    ? config.proxies
    : [];

  const currentProxyNames = currentProxies
    .map(p =>
      typeof p === "string"
        ? p
        : (p && typeof p.name === "string" ? p.name : null)
    )
    .filter(Boolean);
    
      // ============================================================
  // 节点名称过滤
  //
  // 仅排除中文机场杂项信息。
  // 不修改原始 config.proxies。
  // ============================================================

  const excludedProxyName = [
    /套餐/,
    /剩余流量/,
    /流量剩余/,
    /流量用量/,
    /已用流量/,
    /总流量/,
    /流量重置/,
    /到期/,
    /过期/,
    /有效期/,
    /剩余时间/,
    /官网/,
    /续费/,
    /公告/,
    /通知/,
    /客服/,
    /工单/,
    /邀请链接/,
    /使用说明/,
    /天/
  ];

  const usableProxyNames = currentProxyNames.filter(name =>
    !excludedProxyName.some(pattern => pattern.test(name))
  );

  const fixed = {
    "mixed-port": 7890,
    "allow-lan": false,
    "bind-address": "*",
    "mode": "rule",
    "log-level": "info",
    "external-controller": "127.0.0.1:9090",
    "unified-delay": true,
    "tcp-concurrent": true,
    //下方IPv6可根据需求调整为true
    "ipv6": false,

    "tun": {
      "enable": true,
      "stack": "gvisor",
      "auto-route": true,
      "auto-detect-interface": true,
      "strict-route": true,
      "dns-hijack": [
        "any:53",
        "tcp://any:53"
      ]
    },

    "dns": {
      "enable": true,
      "respect-rules": true,
      "ipv6": false,
      //上下两处可根据需要调整为true
      "prefer-h3": false,
      "enhanced-mode": "fake-ip",
      "fake-ip-range": "198.18.0.1/16",

      "default-nameserver": [
        "223.5.5.5",
        "119.29.29.29",
        "2400:3200::1"
      ],

      "nameserver": [
        "https://dns.cloudflare.com/dns-query",
        "https://dns.google/dns-query"
      ],
      
      //下方可根据需要设置节点域名专用DNS
      //部分机场会要求私有DNS解析节点域名
      //配置机场私有DNS时删除 null, 并按以下格式书写。
      /*
      "proxy-server-nameserver-policy": {
        "+.你的机场节点域名.com": "https://机场指定DNS/dns-query",
        "+.你的节点域名.net": "tls://机场指定DNS:853"
      },
      */
      "proxy-server-nameserver-policy": null,

      "proxy-server-nameserver": [
        "https://dns.alidns.com/dns-query",
        "https://doh.pub/dns-query"
      ],

      "direct-nameserver": [
        "https://dns.alidns.com/dns-query",
        "https://doh.pub/dns-query"
      ],

      "nameserver-policy": {
        "dns.cloudflare.com": [
          "1.1.1.1",
          "1.0.0.1"
        ],

        "dns.google": [
          "8.8.8.8",
          "8.8.4.4"
        ],

        "dns.alidns.com": [
          "223.5.5.5",
          "223.6.6.6"
        ],

        "doh.pub": [
          "1.12.12.12",
          "120.53.53.53"
        ],

        "rule-set:ChinaMax_Domain": [
          "https://dns.alidns.com/dns-query",
          "https://doh.pub/dns-query"
        ]

      },

      "fallback": [
        "https://anycast.uncensoreddns.org/dns-query"
      ],

      "fallback-filter": {
        "geoip": true,
        "geoip-code": "CN",
        "ipcidr": [
          "240.0.0.0/4",
          "127.0.0.0/8",
          "0.0.0.0/32"
        ]
      },

      "fake-ip-filter": [
        "rule-set:ChinaMax_Domain",
        "rule-set:ByteDance_CN_Domain",
        "*.lan",
        "*.local",
        "localhost",
        "*.msftconnecttest.com",
        "*.msftncsi.com",
        "*.msidentity.com",
        "captive.apple.com",
        "*.push.apple.com",
        "stun.*",
        "+.stun.*.*",
        "+.stun.*.*.*",
        "+.stun.*.*.*.*",
        "+.stun.*.*.*.*.*",
        "speedtest.net"
      ]
    },

    "profile": {
      "store-selected": true,
      "store-fake-ip": true
    }
  };
  // ============================================================
  // 节点池
  // ============================================================

  fixed.proxies = currentProxies;
  fixed["proxy-groups"] = [];

  // ============================================================
  // 1. 主策略组
  //
  // Auto 组故意不在这里生成。
  // Auto 会在所有普通服务策略组之后生成。
  // ============================================================

  fixed["proxy-groups"].push(
    {
      "name": "🔘 PROXY-Gate",
      "type": "select",
      "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Proxy.png",
      "proxies": [
        "🖥️ All-Nodes",
        "DIRECT"
      ]
    },

    {
      "name": "🖥️ All-Nodes",
      "type": "select",
      "proxies": usableProxyNames.slice(),
      "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Server.png"
    },

    {
      "name": "Apple Push",
      "type": "fallback",
      "icon": "https://raw.githubusercontent.com/kiki-rgb-00/kiki/refs/heads/main/Ti/applepush.png",
      "proxies": [
        "APNs-Fallback",
        "DIRECT"
      ],
      "url": "https://captive.apple.com/hotspot-detect.html",
      "interval": 300
    }
  );

  // ============================================================
  // 2. 普通服务策略组
  //
  // 暂时只放 PROXY-Gate / DIRECT。
  // 后面检测完节点地区后，再把实际存在的其他组插入。
  //
  // ============================================================

  fixed["proxy-groups"].push({
    "name": "YouTube",
    "type": "select",
    "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/YouTube.png",
    "proxies": [
      
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "Netflix",
    "type": "select",
    "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Netflix.png",
    "proxies": [
      
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "Disney+",
    "type": "select",
    "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure@master/IconSet/Color/Disney+.png",
    "proxies": [
      
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "Emby",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Emby.png",
    "proxies": [
      
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "Spotify",
    "type": "select",
    "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Spotify.png",
    "proxies": [
      
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "TikTok",
    "type": "select",
    "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/TikTok.png",
    "proxies": [
      
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "Twitch",
    "type": "select",
    "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Twitch.png",
    "proxies": [
      
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "ChatGPT",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/kiki-rgb-00/kiki/refs/heads/main/Ti/ChatGPT.png",
    "proxies": [
      
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "Gemini",
    "type": "select",
    "icon": "https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/png/google-gemini.png",
    "proxies": [
      
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "Claude",
    "type": "select",
    "icon": "https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/png/anthropic.png",
    "proxies": [
      
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "Grok",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/luestr/IconResource/main/App_icon/120px/Grok.png",
    "proxies": [
      
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  // ============================================================
  // Facebook / Instagram / Threads / Meta AI / Muse / WhatsApp
  // 统一使用 Meta 策略组。
  // ============================================================

  fixed["proxy-groups"].push({
    "name": "Meta",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/kiki-rgb-00/kiki/refs/heads/main/Ti/Meta.png",
    "proxies": [
      
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "Telegram",
    "type": "select",
    "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Telegram.png",
    "proxies": [
      
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "LINE",
    "type": "select",
    "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Line.png",
    "proxies": [
      
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  // ============================================================
  // Microsoft
  // Microsoft / Copilot 共用 Microsoft 策略组。
  // ============================================================

  fixed["proxy-groups"].push({
    "name": "Microsoft",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Microsoft.png",
    "proxies": [
      
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "Google",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/kiki-rgb-00/kiki/refs/heads/main/Ti/Google.PNG",
    "proxies": [
      
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  // ============================================================
  // Apple
  // ============================================================

  fixed["proxy-groups"].push({
    "name": "Apple",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Apple_2.png",
    "proxies": [
      
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  // ============================================================
  // iCloud
  // 独立于 Apple 策略组。
  // 规则来源：
  // MRS/iCloud.mrs
  // ============================================================

  fixed["proxy-groups"].push({
    "name": "iCloud",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/iCloud.png",
    "proxies": [
      
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "Amazon",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Amazon.png",
    "proxies": [
      
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });


  fixed["proxy-groups"].push({
    "name": "X",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/X.png",
    "proxies": [
      
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "Github",
    "type": "select",
    "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/GitHub.png",
    "proxies": [
      
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "Speedtest",
    "type": "select",
    "icon": "https://cdn.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Speedtest.png",
    "proxies": [
      
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });


  // ============================================================
  // Fallback/Auto全地区策略组
  // ============================================================

  fixed["proxy-groups"].push({
    name: "APNs-Fallback",
    type: "fallback",
    proxies: [],
    icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Available_1.png",
    url: "https://captive.apple.com/hotspot-detect.html",
    interval: 300
  });

  fixed["proxy-groups"].push({
    name: "🌍 Global-Fallback",
    type: "fallback",
    proxies: [],
    icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Available_1.png",
    url: "https://www.gstatic.com/generate_204",
    interval: 600
  });

  fixed["proxy-groups"].push({
    name: "🌍 Global-Auto",
    type: "url-test",
    proxies: [],
    icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png",
    url: "https://www.gstatic.com/generate_204",
    interval: 600,
    tolerance: 50
  });

  // ============================================================
  // 3. 地区 Auto
  //
  // 直接读取 Hako 合并后的完整 config.proxies。
  //
  //
  // 所有 Auto 组统一使用 Auto.png 图标。
  // ============================================================

  const regionGroups = [
    {
      key: "SG",
      name: "🇸🇬 SG",
      filter: /([\[]SG[\]]|^SG$|Singapore|\bSG\b|新加坡|狮城|🇸🇬)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "HK",
      name: "🇭🇰 HK",
      filter: /([\[]HK[\]]|^HK$|Hong[ _-]?Kong|\bHK\b|香港|🇭🇰)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "MO",
      name: "🇲🇴 MO",
      filter: /([\[]MO[\]]|^MO$|Macau|Macao|\bMO\b|澳门|澳門|🇲🇴)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "JP",
      name: "🇯🇵 JP",
      filter: /([\[]JP[\]]|^JP$|Japan|\bJP\b|日本|东京|大阪|🇯🇵)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "TW",
      name: "🇹🇼 TW",
      filter: /([\[]TW[\]]|^TW$|Taiwan|Taibei|Taipei|\bTW\b|台湾|臺灣|台北|高雄|🇹🇼)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "US",
      name: "🇺🇸 US",
      filter: /([\[]US[\]]|^US$|USA|United[ _-]?States|\bUS\b|美国|美國|🇺🇸)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "UK",
      name: "🇬🇧 UK",
      filter: /([\[]UK[\]]|^UK$|United[ _-]?Kingdom|Britain|England|\bUK\b|英国|英國|伦敦|🇬🇧)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "DE",
      name: "🇩🇪 DE",
      filter: /([\[]DE[\]]|^DE$|Germany|Deutschland|\bDE\b|德国|德國|法兰克福|🇩🇪)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "FR",
      name: "🇫🇷 FR",
      filter: /([\[]FR[\]]|^FR$|France|\bFR\b|法国|法國|巴黎|🇫🇷)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "RU",
      name: "🇷🇺 RU",
      filter: /([\[]RU[\]]|^RU$|Russia|Russian[ _-]?Federation|\bRU\b|俄罗斯|俄羅斯|莫斯科|伯力|🇷🇺)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "CA",
      name: "🇨🇦 CA",
      filter: /([\[]CA[\]]|^CA$|Canada|\bCA\b|加拿大|🇨🇦)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "AU",
      name: "🇦🇺 AU",
      filter: /([\[]AU[\]]|^AU$|Australia|\bAU\b|澳大利亚|澳洲|澳大利亞|🇦🇺)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "KR",
      name: "🇰🇷 KR",
      filter: /([\[]KR[\]]|^KR$|Korea|South[ _-]?Korea|\bKR\b|韩国|韓國|首尔|首爾|🇰🇷)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "IT",
      name: "🇮🇹 IT",
      filter: /([\[]IT[\]]|^IT$|Italy|Italian|\bIT\b|意大利|義大利|米兰|米蘭|罗马|羅馬|🇮🇹)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "ES",
      name: "🇪🇸 ES",
      filter: /([\[]ES[\]]|^ES$|Spain|Spanish|\bES\b|西班牙|马德里|馬德里|🇪🇸)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "NL",
      name: "🇳🇱 NL",
      filter: /([\[]NL[\]]|^NL$|Netherlands|Dutch|\bNL\b|荷兰|荷蘭|阿姆斯特丹|🇳🇱)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "FI",
      name: "🇫🇮 FI",
      filter: /([\[]FI[\]]|^FI$|Finland|Finnish|\bFI\b|芬兰|芬蘭|赫尔辛基|赫爾辛基|🇫🇮)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "NO",
      name: "🇳🇴 NO",
      filter: /([\[]NO[\]]|^NO$|Norway|Norwegian|\bNO\b|挪威|奥斯陆|奧斯陸|🇳🇴)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "SE",
      name: "🇸🇪 SE",
      filter: /([\[]SE[\]]|^SE$|Sweden|Swedish|\bSE\b|瑞典|斯德哥尔摩|斯德哥爾摩|🇸🇪)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "CH",
      name: "🇨🇭 CH",
      filter: /([\[]CH[\]]|^CH$|Switzerland|Swiss|\bCH\b|瑞士|苏黎世|蘇黎世|日内瓦|日內瓦|🇨🇭)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "PL",
      name: "🇵🇱 PL",
      filter: /([\[]PL[\]]|^PL$|Poland|Polish|\bPL\b|波兰|波蘭|华沙|華沙|🇵🇱)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "IN",
      name: "🇮🇳 IN",
      filter: /([\[]IN[\]]|^IN$|India|Indian|\bIN\b|印度|🇮🇳)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "PH",
      name: "🇵🇭 PH",
      filter: /([\[]PH[\]]|^PH$|Philippines|Filipino|\bPH\b|菲律宾|菲律賓|马尼拉|馬尼拉|🇵🇭)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "BR",
      name: "🇧🇷 BR",
      filter: /([\[]BR[\]]|^BR$|\bBR\b|Brazil|Brasil|Brazilian|巴西|圣保罗|聖保羅|里约热内卢|里約熱內盧|Sao[ _-]?Paulo|Rio[ _-]?de[ _-]?Janeiro|🇧🇷)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "NZ",
      name: "🇳🇿 NZ",
      filter: /([\[]NZ[\]]|^NZ$|\bNZ\b|New[ _-]?Zealand|Kiwi|新西兰|紐西蘭|奥克兰|奧克蘭|惠灵顿|惠靈頓|Auckland|Wellington|🇳🇿)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "TH",
      name: "🇹🇭 TH",
      filter: /([\[]TH[\]]|^TH$|\bTH\b|Thailand|Thai|泰国|泰國|曼谷|清迈|清邁|普吉岛|普吉島|Bangkok|Chiang[ _-]?Mai|Phuket|🇹🇭)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "VN",
      name: "🇻🇳 VN",
      filter: /([\[]VN[\]]|^VN$|Vietnam|Vietnamese|\bVN\b|越南|河内|河內|胡志明|🇻🇳)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "MY",
      name: "🇲🇾 MY",
      filter: /([\[]MY[\]]|^MY$|Malaysia|Malaysian|\bMY\b|马来西亚|馬來西亞|吉隆坡|🇲🇾)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "AR",
      name: "🇦🇷 AR",
      filter: /([\[]AR[\]]|^AR$|\bAR\b|Argentina|Argentine|阿根廷|布宜诺斯艾利斯|Buenos[ _-]?Aires|🇦🇷)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    },

    {
      key: "TR",
      name: "🇹🇷 TR",
      filter: /([\[]TR[\]]|^TR$|\bTR\b|Turkey|Türkiye|Turkiye|Turkish|土耳其|伊斯坦布尔|伊斯坦堡|Istanbul|🇹🇷)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    }
  ];

  const existingRegionalAutos = [];

  regionGroups.forEach(region => {
    const matched = usableProxyNames.filter(
  name => region.filter.test(name)
  );

    const autoName = region.name + "-Auto";

    // 只要有 1 个及以上节点，就生成该地区 Auto组
    if (matched.length < 1) {
      return;
    }

    fixed["proxy-groups"].push({
      name: autoName,
      type: "url-test",
      proxies: matched,
      icon: region.icon,
      url: "https://www.gstatic.com/generate_204",
      interval: 900,
      tolerance: 50
    });

    existingRegionalAutos.push(autoName);
  });

  // ============================================================
  // 4. 将实际存在的 Auto 组加入服务策略组
  //
  // 顺序固定为：
  // 🔘 PROXY-Gate
  // 🖥️ All-Nodes
  // 🌍 Global-Fallback
  // 🌍 Global-Auto
  // 🇸🇬 SG-Auto
  // ...
  // DIRECT
  // ============================================================

  const serviceProxyChoices = [
    "🔘 PROXY-Gate",
    ...(existingRegionalAutos.length
      ? [
          "🖥️ All-Nodes",
          "🌍 Global-Fallback",
          "🌍 Global-Auto"
         ]
      : []),
    ...existingRegionalAutos,
    "DIRECT"
  ];

  const serviceGroupNames = [
    "YouTube",
    "Netflix",
    "Disney+",
    "Emby",
    "Spotify",
    "TikTok",
    "Twitch",
    "ChatGPT",
    "Gemini",
    "Claude",
    "Grok",
    "Meta",
    "Telegram",
    "LINE",
    "Microsoft",
    "Google",
    "Apple",
    "iCloud",
    "Amazon",
    "X",
    "Github",
    "Speedtest"
  ];

  fixed["proxy-groups"].forEach(group => {
    if (serviceGroupNames.includes(group.name)) {
      group.proxies = serviceProxyChoices.slice();
    }
  });

  // ============================================================
  // 5. PROXY-Gate 总出口组
  //
  // 顺序固定为：
  //
  // 🌍 Global-Fallback
  // 🌍 Global-Auto
  // 🇸🇬 SG-Auto
  // ...
  // 🖥️ All-Nodes
  // DIRECT
  // ============================================================

  const proxyGate = fixed["proxy-groups"].find(
    group => group.name === "🔘 PROXY-Gate"
  );

  if (proxyGate) {
    proxyGate.proxies = [
      "🌍 Global-Fallback",
      ...(existingRegionalAutos.length
        ? [
            "🌍 Global-Auto",
           ]
        : []),
      ...existingRegionalAutos,
      "🖥️ All-Nodes",
      "DIRECT"
    ];
  }

  // ============================================================
  // 7. Global-Fallback / Global-Auto
  //
  // 两个组均引用所有实际生成的地区 Auto。
  //
  // Global-Fallback：跨地区故障转移
  // Global-Auto：跨地区自动测速，选择最快地区
  // ============================================================

  // 更新 Fallback / Auto 组的地区节点引用
  // ============================================================

  const fallbackNames = [
    "APNs-Fallback",
    "🌍 Global-Fallback",
    "🌍 Global-Auto"
  ];

  fixed["proxy-groups"].forEach(group => {
    if (fallbackNames.includes(group.name)) {
      group.proxies = existingRegionalAutos.slice();
    }
  });
  
  // ============================================================
  // Rules
  // ============================================================

  fixed.rules = [
    "IP-CIDR,192.168.0.0/16,DIRECT,no-resolve",
    "IP-CIDR,10.0.0.0/8,DIRECT,no-resolve",
    "IP-CIDR,172.16.0.0/12,DIRECT,no-resolve",
    "IP-CIDR,127.0.0.0/8,DIRECT,no-resolve",
    "GEOIP,LAN,DIRECT,no-resolve",

    // Apple Push 必须在普通 Apple / iCloud 规则之前
    "DOMAIN-SUFFIX,push.apple.com,Apple Push",
    "DOMAIN-KEYWORD,push-apple.com.akadns.net,Apple Push",
    "DOMAIN-KEYWORD,apple.com.edgekey.net,Apple Push",
    "IP-CIDR,17.249.0.0/16,Apple Push,no-resolve",
    "IP-CIDR,17.252.0.0/16,Apple Push,no-resolve",
    "IP-CIDR,17.57.144.0/22,Apple Push,no-resolve",
    "IP-CIDR,17.188.128.0/18,Apple Push,no-resolve",
    "IP-CIDR,17.188.20.0/23,Apple Push,no-resolve",
    "IP-CIDR6,2620:149:a44::/48,Apple Push,no-resolve",
    "IP-CIDR6,2403:300:a42::/48,Apple Push,no-resolve",
    "IP-CIDR6,2403:300:a51::/48,Apple Push,no-resolve",
    "IP-CIDR6,2a01:b740:a42::/48,Apple Push,no-resolve",

    //下方为广告规则集误拦截的规则
    "DOMAIN-SUFFIX,geminiweb-pa.clients6.google.com,Gemini",

    //下方为各类规则集误匹配规则



    // 广告 / 隐私
    "RULE-SET,AWAvenue_Domain,REJECT",
    "RULE-SET,ACL4SSR_BanAD,REJECT",
    "RULE-SET,ACL4SSR_BanEasyListChina,REJECT",
    "RULE-SET,ACL4SSR_BanEasyListChina_IP,REJECT",
    "RULE-SET,ACL4SSR_BanEasyList,REJECT",
    "RULE-SET,ACL4SSR_BanEasyList_IP,REJECT",
    "RULE-SET,ACL4SSR_BanEasyPrivacy,REJECT",
    "RULE-SET,ACL4SSR_BanEasyPrivacy_IP,REJECT",
    "RULE-SET,ACL4SSR_BanProgramAD,REJECT",
    "RULE-SET,ACL4SSR_BanProgramAD_IP,REJECT",
    // 加密货币相关
    "DOMAIN-SUFFIX,aicoin.com,🔘 PROXY-Gate",
    "DOMAIN-SUFFIX,coinbase.com,🔘 PROXY-Gate",
    "DOMAIN-SUFFIX,binance.com,🔘 PROXY-Gate",
    "DOMAIN-SUFFIX,kraken.com,🔘 PROXY-Gate",
    "DOMAIN-SUFFIX,crypto.com,🔘 PROXY-Gate",
    "DOMAIN-SUFFIX,okx.com,🔘 PROXY-Gate",
    "DOMAIN-SUFFIX,bybit.com,🔘 PROXY-Gate",
    "DOMAIN-SUFFIX,bitget.com,🔘 PROXY-Gate",
    "DOMAIN-SUFFIX,metamask.io,🔘 PROXY-Gate",
    "DOMAIN-SUFFIX,phantom.com,🔘 PROXY-Gate",
    "DOMAIN-SUFFIX,trustwallet.com,🔘 PROXY-Gate",
    "DOMAIN-SUFFIX,ledger.com,🔘 PROXY-Gate",

    // YouTube
    "RULE-SET,Youtube_Domain,YouTube",

    // Netflix
    "RULE-SET,Netflix_Domain,Netflix",

    // Disney+
    "RULE-SET,Disney_Domain,Disney+",

    // Emby
    "RULE-SET,Emby_Domain,Emby",

    // Spotify
    "RULE-SET,Spotify_Domain,Spotify",

    // TikTok
    "RULE-SET,TikTok_Domain,TikTok",

    // Twitch
    "RULE-SET,Twitch_Domain,Twitch",

    // OpenAi ChatGPT
    "RULE-SET,OpenAI_Domain,ChatGPT",
    "DOMAIN-SUFFIX,chatgpt.com,ChatGPT",
    "DOMAIN,cdn.openaimerge.com,ChatGPT",
    "DOMAIN,setup.auth.openai.com,ChatGPT",
    "DOMAIN,cdn.workos.com,ChatGPT",
    "DOMAIN,forwarder.workos.com,ChatGPT",
    "DOMAIN,images.workoscdn.com,ChatGPT",
    "DOMAIN,workos.imgix.net,ChatGPT",
    "DOMAIN,setup.workos.com,ChatGPT",
    "DOMAIN,ct.sendgrid.net,ChatGPT",
    "DOMAIN,oaistatsig.com,ChatGPT",
    "DOMAIN,rum.browser-intake-datadoghq.com,ChatGPT",
    "DOMAIN,challenges.cloudflare.com,ChatGPT",
    "DOMAIN-KEYWORD,openai,ChatGPT",

    // Google Gemini
    "RULE-SET,Gemini_Domain,Gemini",
    "DOMAIN-SUFFIX,gemini.googleusercontent.com,Gemini",

    // Anthropic Claude
    "RULE-SET,Anthropic_Domain,Claude",
    "DOMAIN-SUFFIX,claude.ai,Claude",
    "DOMAIN-SUFFIX,anthropic.com,Claude",
    "DOMAIN-SUFFIX,claudeusercontent.com,Claude",
    "DOMAIN-SUFFIX,claudeusercontent.com.cdn.cloudflare.net,Claude",

    // Grok
    "RULE-SET,Grok_Domain,Grok",

    // Meta
    "RULE-SET,Facebook_Domain,Meta",
    "RULE-SET,Meta_Domain,Meta",
    "RULE-SET,Instagram_Domain,Meta",
    "RULE-SET,WhatsApp_Domain,Meta",
    "DOMAIN-KEYWORD,whatsapp,Meta",
    "DOMAIN-SUFFIX,threads.com,Meta",
    "DOMAIN-SUFFIX,threads.net,Meta",
    "DOMAIN-SUFFIX,threadsusercontent.com,Meta",
    "DOMAIN-SUFFIX,meta.ai,Meta",
    "DOMAIN-SUFFIX,ai.meta.com,Meta",
    "DOMAIN-SUFFIX,muse.ai,Meta",
    "DOMAIN-SUFFIX,metaaivm.com,Meta",
    "IP-CIDR,157.240.0.0/16,Meta,no-resolve",
    "IP-CIDR,31.13.64.0/18,Meta,no-resolve",
    "IP-CIDR,69.171.224.0/19,Meta,no-resolve",
    "IP-CIDR,173.252.64.0/18,Meta,no-resolve",

    // LINE
    "RULE-SET,Line_Domain,LINE",

    // GitHub
    "RULE-SET,GitHub_Domain,Github",
    "DOMAIN-SUFFIX,github.com,Github",

    // Microsoft / Copilot
    "DOMAIN,res.public.onecdn.static.microsoft,Microsoft",
    "RULE-SET,Copilot_Domain,Microsoft",
    "RULE-SET,Microsoft_Domain,Microsoft",

    // iCloud
    "DOMAIN,mask.icloud.com,iCloud",
    "DOMAIN,mask-h2.icloud.com,iCloud",
    "DOMAIN,mask-api.icloud.com,iCloud",
    "DOMAIN,probe.icloud.com,iCloud",
    "DOMAIN,pong.icloud.com,iCloud",
    "DOMAIN,metrics.icloud.com,iCloud",
    "DOMAIN-SUFFIX,apple-dns.net,iCloud",
    "DOMAIN-KEYWORD,icloud.com.akadns.net,iCloud",
    "RULE-SET,iCloud_Domain,iCloud",

    // Apple
    "RULE-SET,Apple_Domain,Apple",

    // Amazon
    "RULE-SET,Amazon_Domain,Amazon",

    // Google
    "RULE-SET,Google_Domain,Google",
    "DOMAIN-SUFFIX,googleapis.com,Google",

    // X
    "DOMAIN-SUFFIX,x.com,X",
    "DOMAIN-SUFFIX,twitter.com,X",
    "DOMAIN-SUFFIX,t.co,X",
    "DOMAIN-SUFFIX,twimg.com,X",
    "DOMAIN-SUFFIX,tweetdeck.com,X",
    "DOMAIN-SUFFIX,pscp.tv,X",
    "DOMAIN-SUFFIX,periscope.tv,X",
    "DOMAIN-SUFFIX,twtrdns.net,X",

    // Telegram
    "RULE-SET,Telegram_Domain,Telegram",
    "IP-CIDR,91.108.4.0/22,Telegram,no-resolve",
    "IP-CIDR,91.108.8.0/22,Telegram,no-resolve",
    "IP-CIDR,91.108.12.0/22,Telegram,no-resolve",
    "IP-CIDR,91.108.16.0/22,Telegram,no-resolve",
    "IP-CIDR,91.108.20.0/22,Telegram,no-resolve",
    "IP-CIDR,91.108.56.0/22,Telegram,no-resolve",
    "IP-CIDR,91.105.192.0/23,Telegram,no-resolve",
    "IP-CIDR,149.154.160.0/20,Telegram,no-resolve",
    "IP-CIDR,185.76.151.0/24,Telegram,no-resolve",
    "IP-CIDR6,2001:b28:f23d::/48,Telegram,no-resolve",
    "IP-CIDR6,2001:b28:f23f::/48,Telegram,no-resolve",
    "IP-CIDR6,2001:b28:f23c::/48,Telegram,no-resolve",
    "IP-CIDR6,2001:67c:4e8::/48,Telegram,no-resolve",
    "IP-CIDR6,2a0a:f280::/32,Telegram,no-resolve",
    "IP-ASN,62041,Telegram",
    "IP-ASN,62014,Telegram",
    "IP-ASN,59930,Telegram",

    // Speedtest
    "DOMAIN-SUFFIX,speedtest.net,Speedtest",
    "DOMAIN-SUFFIX,speedtest.com,Speedtest",
    "DOMAIN-SUFFIX,ookla.com,Speedtest",
    "DOMAIN-SUFFIX,ooklaserver.net,Speedtest",
    "DOMAIN-SUFFIX,ookla.net,Speedtest",
    "DOMAIN-SUFFIX,speedtestcustom.com,Speedtest",

    // 中国大陆
    "RULE-SET,ByteDance_CN_Domain,DIRECT",
    "RULE-SET,ChinaMax_Domain,DIRECT",
    "GEOIP,CN,DIRECT",

    // 最终兜底
    "MATCH,🔘 PROXY-Gate"
  ];

  // ============================================================
  // Rule Providers
  // ============================================================

  fixed["rule-providers"] = {

    "AWAvenue_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/TG-Twilight/AWAvenue-Ads-Rule/main/Filters/AWAvenue-Ads-Rule-Clash-No.Unwelcome.mrs"
    },
    "ACL4SSR_BanAD": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/mrs/BanAD_domain.mrs"
    },
    "ACL4SSR_BanEasyListChina": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/mrs/BanEasyListChina_domain.mrs"
    },
    "ACL4SSR_BanEasyListChina_IP": {
      "type": "http",
      "behavior": "ipcidr",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/mrs/BanEasyListChina_ip.mrs"
    },
    "ACL4SSR_BanEasyList": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/mrs/BanEasyList_domain.mrs"
    },
    "ACL4SSR_BanEasyList_IP": {
      "type": "http",
      "behavior": "ipcidr",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/mrs/BanEasyList_ip.mrs"
    },
    "ACL4SSR_BanEasyPrivacy": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/mrs/BanEasyPrivacy_domain.mrs"
    },
    "ACL4SSR_BanEasyPrivacy_IP": {
      "type": "http",
      "behavior": "ipcidr",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/mrs/BanEasyPrivacy_ip.mrs"
    },
    "ACL4SSR_BanProgramAD": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/mrs/BanProgramAD_domain.mrs"
    },
    "ACL4SSR_BanProgramAD_IP": {
      "type": "http",
      "behavior": "ipcidr",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/mrs/BanProgramAD_ip.mrs"
    },

    "ChinaMax_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/kiki-rgb-00/kiki/main/MRS/ChinaMax_Domain.mrs"
    },

    "Apple_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/apple.mrs"
    },
    "iCloud_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/icloud.mrs"
    },

    "OpenAI_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/openai.mrs"
    },

    "Anthropic_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/anthropic.mrs"
    },

    "Gemini_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/google-gemini.mrs"
    },

    "Google_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/kiki-rgb-00/kiki/main/MRS/Google_Domain.mrs"
    },

    "Youtube_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/youtube.mrs"
    },

    "Amazon_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/amazon.mrs"
    },

    "Netflix_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/netflix.mrs"
    },

    "Spotify_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/spotify.mrs"
    },

    "TikTok_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/tiktok.mrs"
    },

    "Microsoft_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/microsoft.mrs"
    },

    "Copilot_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/kiki-rgb-00/kiki/refs/heads/main/MRS/Copilot_Domain.mrs"
    },

    "Facebook_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/facebook.mrs"
    },

    "Meta_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/meta.mrs"
    },

    "Instagram_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/instagram.mrs"
    },

    "WhatsApp_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/whatsapp.mrs"
    },

    "Telegram_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/telegram.mrs"
    },

    "Grok_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/kiki-rgb-00/kiki/refs/heads/main/MRS/Grok_Domain.mrs"
    },

    "Disney_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/disney.mrs"
    },

    "Twitch_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/twitch.mrs"
    },

    "Line_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/line.mrs"
    },

    "GitHub_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/github.mrs"
    },

    "ByteDance_CN_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/kiki-rgb-00/kiki/refs/heads/main/MRS/ByteDance_CN_Domain.mrs"
    },

    "Emby_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/kiki-rgb-00/kiki/refs/heads/main/MRS/Emby_Domain.mrs"
    }
  };

  return fixed;
}