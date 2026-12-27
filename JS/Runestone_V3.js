/* Runestone V3 — routing-only Hako post-merge override.
 * Import the raw JavaScript URL, save, and select it after node-source merging.
 * Network settings and node objects are retained. Rules and groups are replaced.
 * URL import is a snapshot: re-import to upgrade. See docs/RUNESTONE_V3.md.
 */
const RUNESTONE = {repository: "kiki-rgb-00/kiki", personal: false};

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
  // 不修改原始 config.proxies 和节点对象。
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


  if (!config || typeof config !== "object" || Array.isArray(config)) {
    throw new Error("Runestone: expected a configuration object");
  }
  if (!currentProxies.length) {
    throw new Error("Runestone: no materialized nodes; select node sources and use the post-merge script stage");
  }
  if (currentProxies.some(p => !p || typeof p !== "object" || typeof p.name !== "string" || !p.name.trim())) {
    throw new Error("Runestone: every node must be an object with a non-empty name");
  }
  if (new Set(currentProxyNames).size !== currentProxyNames.length) {
    throw new Error("Runestone: duplicate node names; rename conflicting nodes in the source");
  }

  // Preserve client-owned networking and provider fields. Replace routing below.
  const fixed = Object.assign({}, config);
  fixed.mode = "rule";
  fixed.profile = Object.assign({}, config.profile, {"store-selected": true});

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
      "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Final.png",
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
  // 这里暂时只放 All-Nodes / PROXY-Gate / DIRECT。
  // 后面检测完节点地区后，再把实际存在的 Auto 组插入。
  //
  // 因此：
  // 没有法国节点 → 不会出现 FR-Auto
  // 没有俄罗斯节点 → 不会出现 RU-Auto
  // ============================================================

  fixed["proxy-groups"].push({
    "name": "YouTube",
    "type": "select",
    "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/YouTube.png",
    "proxies": [
      "🖥️ All-Nodes",
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "Netflix",
    "type": "select",
    "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Netflix.png",
    "proxies": [
      "🖥️ All-Nodes",
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "Disney+",
    "type": "select",
    "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure@master/IconSet/Color/Disney+.png",
    "proxies": [
      "🖥️ All-Nodes",
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  // ============================================================
  // Emby
  //
  // 独立于 Disney+ 的服务策略组。
  // 规则来源：
  // MRS/Emby.mrs
  // ============================================================

  fixed["proxy-groups"].push({
    "name": "Emby",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Emby.png",
    "proxies": [
      "🖥️ All-Nodes",
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "Spotify",
    "type": "select",
    "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Spotify.png",
    "proxies": [
      "🖥️ All-Nodes",
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "TikTok",
    "type": "select",
    "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/TikTok.png",
    "proxies": [
      "🖥️ All-Nodes",
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "Twitch",
    "type": "select",
    "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Twitch.png",
    "proxies": [
      "🖥️ All-Nodes",
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "ChatGPT",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/kiki-rgb-00/kiki/refs/heads/main/Ti/ChatGPT.png",
    "proxies": [
      "🖥️ All-Nodes",
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "Gemini",
    "type": "select",
    "icon": "https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/png/google-gemini.png",
    "proxies": [
      "🖥️ All-Nodes",
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "Claude",
    "type": "select",
    "icon": "https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/png/anthropic.png",
    "proxies": [
      "🖥️ All-Nodes",
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  // Microsoft
  //
  // Microsoft / Copilot 共用 Microsoft 策略组。
  // 具体规则通过 Microsoft.mrs、Copilot_Domain.mrs
  // 和 Copilot_IP.mrs 提供。
  fixed["proxy-groups"].push({
    "name": "Microsoft",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Microsoft.png",
    "proxies": [
      "🖥️ All-Nodes",
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "Grok",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/luestr/IconResource/main/App_icon/120px/Grok.png",
    "proxies": [
      "🖥️ All-Nodes",
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "Google",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/kiki-rgb-00/kiki/refs/heads/main/Ti/Google.PNG",
    "proxies": [
      "🖥️ All-Nodes",
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  // Apple 紧跟 Google
  fixed["proxy-groups"].push({
    "name": "Apple",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Apple_2.png",
    "proxies": [
      "🖥️ All-Nodes",
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  // iCloud 紧跟 Apple
  fixed["proxy-groups"].push({
    "name": "iCloud",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/iCloud.png",
    "proxies": [
      "🖥️ All-Nodes",
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "X",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/X.png",
    "proxies": [
      "🖥️ All-Nodes",
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  // ============================================================
  // Meta
  //
  // Facebook / Instagram / Threads / Messenger /
  // Meta AI / Muse 统一使用 Meta 策略组。
  //
  // WhatsApp 保持独立策略组，不归入 Meta。
  // ============================================================

  fixed["proxy-groups"].push({
    "name": "Meta",
    "type": "select",
    "icon": "https://raw.githubusercontent.com/kiki-rgb-00/kiki/refs/heads/main/Ti/Meta.png",
    "proxies": [
      "🖥️ All-Nodes",
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "Telegram",
    "type": "select",
    "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Telegram.png",
    "proxies": [
      "🖥️ All-Nodes",
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "LINE",
    "type": "select",
    "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Line.png",
    "proxies": [
      "🖥️ All-Nodes",
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "Github",
    "type": "select",
    "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/GitHub.png",
    "proxies": [
      "🖥️ All-Nodes",
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  fixed["proxy-groups"].push({
    "name": "Speedtest",
    "type": "select",
    "icon": "https://cdn.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Speedtest.png",
    "proxies": [
      "🖥️ All-Nodes",
      "🔘 PROXY-Gate",
      "DIRECT"
    ]
  });

  // ============================================================
  // 3. 地区 Auto
  //
  // 直接读取 Hako 合并后的完整 config.proxies。
  //
  // 没有节点的地区不会生成策略组。
  // ============================================================

  const regionGroups = [
    {
      key: "SG",
      name: "🇸🇬 SG",
      filter: /([\[]SG[\]]|^SG$|Singapore|\bSG\b|新加坡|狮城|🇸🇬)/i,
      icon: "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Singapore.png"
    },

    {
      key: "HK",
      name: "🇭🇰 HK",
      filter: /([\[]HK[\]]|^HK$|Hong[ _-]?Kong|\bHK\b|香港|🇭🇰)/i,
      icon: "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Hong_Kong.png"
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
      icon: "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Japan.png"
    },

    {
      key: "TW",
      name: "🇹🇼 TW",
      filter: /([\[]TW[\]]|^TW$|Taiwan|Taibei|Taipei|\bTW\b|台湾|臺灣|台北|高雄|🇹🇼)/i,
      icon: "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Taiwan.png"
    },

    {
      key: "US",
      name: "🇺🇸 US",
      filter: /([\[]US[\]]|^US$|USA|United[ _-]?States|\bUS\b|美国|美國|🇺🇸)/i,
      icon: "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/United_States.png"
    },

    {
      key: "UK",
      name: "🇬🇧 UK",
      filter: /([\[]UK[\]]|^UK$|United[ _-]?Kingdom|Britain|England|\bUK\b|英国|英國|伦敦|🇬🇧)/i,
      icon: "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/United_Kingdom.png"
    },

    {
      key: "DE",
      name: "🇩🇪 DE",
      filter: /([\[]DE[\]]|^DE$|Germany|Deutschland|\bDE\b|德国|德國|法兰克福|🇩🇪)/i,
      icon: "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Germany.png"
    },

    {
      key: "FR",
      name: "🇫🇷 FR",
      filter: /([\[]FR[\]]|^FR$|France|\bFR\b|法国|法國|巴黎|🇫🇷)/i,
      icon: "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/France.png"
    },

    {
      key: "RU",
      name: "🇷🇺 RU",
      filter: /([\[]RU[\]]|^RU$|Russia|Russian[ _-]?Federation|\bRU\b|俄罗斯|俄羅斯|莫斯科|伯力|🇷🇺)/i,
      icon: "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Russia.png"
    }
  ];

  regionGroups.push(
    {
      key: "MY",
      name: "🇲🇾 MY",
      filter: /(🇲🇾|马来西亚|馬來西亞|吉隆坡|Malaysia|Kuala[ _-]?Lumpur|(?:^|[^a-z0-9])MY(?:$|[^a-z0-9])|^MY[0-9])/i,
      icon: "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Malaysia.png"
    },

    {
      key: "AU",
      name: "🇦🇺 AU",
      filter: /(🇦🇺|澳大利亚|澳大利亞|澳洲|悉尼|墨尔本|墨爾本|Australia|Sydney|Melbourne|(?:^|[^a-z0-9])AU(?:$|[^a-z0-9])|^AU[0-9])/i,
      icon: "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Australia.png"
    },

    {
      key: "IN",
      name: "🇮🇳 IN",
      filter: /(🇮🇳|印度|孟买|孟買|新德里|India|Mumbai|New[ _-]?Delhi|(?:^|[^a-z0-9])IN(?:$|[^a-z0-9])|^IN[0-9])/i,
      icon: "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/India.png"
    },
        {
      key: "AR",
      name: "🇦🇷 AR",
      filter: /([\[]AR[\]]|^AR$|\bAR\b|Argentina|Argentine|阿根廷|布宜诺斯艾利斯|Buenos[ _-]?Aires|🇦🇷)/i,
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
      key: "TR",
      name: "🇹🇷 TR",
      filter: /([\[]TR[\]]|^TR$|\bTR\b|Turkey|Türkiye|Turkiye|Turkish|土耳其|伊斯坦布尔|伊斯坦堡|Istanbul|🇹🇷)/i,
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png"
    }
  );

  const existingRegionalAutos = [];

  regionGroups.forEach(region => {
    const matched = usableProxyNames.filter(
  name => region.filter.test(name)
  );

    const autoName = region.name + "-Auto";

    // 没有节点则完全不生成该地区组。
    if (matched.length === 0) {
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

  // Cross-region fallback is available only when regional Auto groups exist.
  // It remains an explicit choice; service groups keep their first candidate.
  const globalFallbackChoices = existingRegionalAutos.length
    ? [
        "🌍 Global-Fallback",
        "🌍 Global-Auto"
      ]
    : [];

  // ============================================================
  // 4. 将实际存在的 Auto 组加入服务策略组
  //
  // 例如：
  // 如果实际只有 US / SG / JP：
  //
  // YouTube:
  // All-Nodes
  // Global-Fallback（如果存在）
  // US-Auto
  // SG-Auto
  // JP-Auto
  // 🔘 PROXY-Gate
  // DIRECT
  //
  // Microsoft 同样自动获得实际存在的地区 Auto。
  // ============================================================

  const serviceProxyChoices = [
    "🔘 PROXY-Gate",
    "🖥️ All-Nodes",
    ...globalFallbackChoices,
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
    "Microsoft",
    "Grok",
    "Google",
    "Apple",
    "iCloud",
    "X",
    "Meta",
    "Telegram",
    "LINE",
    "Github",
    "Speedtest"
  ];

  fixed["proxy-groups"].forEach(group => {
    if (serviceGroupNames.includes(group.name)) {
      group.proxies = serviceProxyChoices.slice();
    }
  });

  // ============================================================
  // 5. 🔘 PROXY-Gate
  //
  // 同样只加入实际存在的地区 Auto。
  // ============================================================

  const proxyGate = fixed["proxy-groups"].find(
    group => group.name === "🔘 PROXY-Gate"
  );

  if (proxyGate) {
    proxyGate.proxies = [
      ...globalFallbackChoices,
      ...existingRegionalAutos,
      "🖥️ All-Nodes",
      "DIRECT"
    ];
  }

  // ============================================================
  // 6. Apple Push 专用 APNs-Fallback
  //
  // 优先引用实际生成的地区 Auto；没有地区 Auto 时使用原始节点兜底。
  //
  // Apple Push 本身仍然保持：
  // Apple Push
  //   ├─ APNs-Fallback
  //   └─ DIRECT
  //
  // APNs-Fallback：
  //   ├─ US-Auto（如果存在）
  //   ├─ SG-Auto（如果存在）
  //   ├─ HK-Auto（如果存在）
  //   └─ ...
  // ============================================================

  fixed["proxy-groups"].push({
    name: "APNs-Fallback",
    type: "fallback",
    proxies: existingRegionalAutos.length ? existingRegionalAutos : usableProxyNames.slice(),
    icon: "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Apple.png",
    url: "https://captive.apple.com/hotspot-detect.html",
    interval: 300
  });

  if (globalFallbackChoices.length) {
    fixed["proxy-groups"].push({
      name: "🌍 Global-Fallback",
      type: "fallback",
      proxies: existingRegionalAutos.slice(),
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Available_1.png",
      url: "https://www.gstatic.com/generate_204",
      interval: 600
    });

    fixed["proxy-groups"].push({
      name: "🌍 Global-Auto",
      type: "url-test",
      proxies: existingRegionalAutos.slice(),
      icon: "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Auto.png",
      url: "https://www.gstatic.com/generate_204",
      interval: 600,
      tolerance: 50
    });
  }

  // ============================================================
  // Rules
  // ============================================================

  fixed.rules = [
    "IP-CIDR,192.168.0.0/16,DIRECT,no-resolve",
    "IP-CIDR,10.0.0.0/8,DIRECT,no-resolve",
    "IP-CIDR,172.16.0.0/12,DIRECT,no-resolve",
    "IP-CIDR,127.0.0.0/8,DIRECT,no-resolve",
    "GEOIP,LAN,DIRECT,no-resolve",

    // Apple Push 必须在普通 Apple 规则之前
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

    //以下规则为规则集误匹配
    "DOMAIN-SUFFIX,geminiweb-pa.clients6.google.com,Gemini",
    //以下规则为修正部分规则集的误匹配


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
    // 加密货币App
    "DOMAIN-SUFFIX,aicoin.com,🔘 PROXY-Gate",
    "DOMAIN-SUFFIX,coinbase.com,🔘 PROXY-Gate",
    "DOMAIN-SUFFIX,binance.com,🔘 PROXY-Gate",
    "DOMAIN-SUFFIX,kraken.com,🔘 PROXY-Gate",
    "DOMAIN-SUFFIX,crypto.com,🔘 PROXY-Gate",
    "DOMAIN-SUFFIX,okx.com,🔘 PROXY-Gate",
    "DOMAIN-SUFFIX,bybit.com,🔘 PROXY-Gate",
    "DOMAIN-SUFFIX,bitget.com,🔘 PROXY-Gate",
    "DOMAIN-SUFFIX,gemini.com,🔘 PROXY-Gate",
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
    "RULE-SET,Emby,Emby",

    // Spotify
    "RULE-SET,Spotify_Domain,Spotify",

    // TikTok
    "RULE-SET,TikTok_Domain,TikTok",

    // Twitch
    "RULE-SET,Twitch_Domain,Twitch",

    // GPT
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

    // Gemini
    "RULE-SET,Gemini,Gemini",
    "DOMAIN-SUFFIX,gemini.googleusercontent.com,Gemini",

    // Claude
    "RULE-SET,Anthropic_Domain,Claude",
    "DOMAIN-SUFFIX,claude.ai,Claude",
    "DOMAIN-SUFFIX,anthropic.com,Claude",
    "DOMAIN-SUFFIX,claudeusercontent.com,Claude",
    "DOMAIN-SUFFIX,claudeusercontent.com.cdn.cloudflare.net,Claude",

    // Github
    "RULE-SET,GitHub_Domain,Github",
    "DOMAIN-SUFFIX,github.com,Github",
    "DOMAIN-SUFFIX,githubusercontent.com,Github",

    // Microsoft / Copilot
    //
    // Microsoft.mrs / Copilot_Domain.mrs / Copilot_IP.mrs
    // 统一进入 Microsoft 策略组。
    "DOMAIN,res.public.onecdn.static.microsoft,Microsoft",
    "RULE-SET,Copilot_Domain,Microsoft",
    "RULE-SET,Microsoft,Microsoft",

    // Grok
    "RULE-SET,Grok_Domain,Grok",    
    
    // iCloud
    "DOMAIN-KEYWORD,icloud.com.akadns.net,iCloud",
    "RULE-SET,iCloud,iCloud",

    // 普通 Apple 流量进入 Apple 策略组
    "RULE-SET,Apple_Domain,Apple",

    // Google
    "RULE-SET,Google_Domain,Google",
    "DOMAIN-KEYWORD,google,Google",
    "DOMAIN-SUFFIX,googleapis.com,Google",

    // X
    "DOMAIN-SUFFIX,x.com,X",
    "DOMAIN-SUFFIX,twitter.com,X",
    "DOMAIN-SUFFIX,t.co,X",
    "DOMAIN-SUFFIX,twimg.com,X",

    // ============================================================
    // Meta
    //
    // Facebook / Instagram / Threads / Messenger / WhatsApp
    // Meta AI / Muse 统一进入 Meta 策略组。
    //
    // ============================================================

    // Meta
    "RULE-SET,Facebook,Meta",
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

    // LINE
    "RULE-SET,Line_Domain,LINE",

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
    "GEOIP,CN,DIRECT,no-resolve",

    // 最终兜底
    "MATCH,🔘 PROXY-Gate"
  ];

  // ============================================================
  // Rule Providers
  // ============================================================

  fixed["rule-providers"] = {

    "Apple_Domain": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/apple.mrs"
    },

    "iCloud": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/icloud.mrs"
    },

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

    "Gemini": {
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

    "Microsoft": {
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

    "Facebook": {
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

    "Emby": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/kiki-rgb-00/kiki/refs/heads/main/MRS/Emby_Domain.mrs"
    }
  };

  // All project-owned MRS resources follow one configurable repository.
  Object.values(fixed["rule-providers"]).forEach(provider => {
    provider.url = provider.url.replace(
      "Sydney-Moses/Network-Profiles",
      RUNESTONE.repository
    );
  });

  fixed.rules = [...new Set(fixed.rules)];

  // ============================================================
  // Additional project-owned services
  //
  // Threads 已经并入 Meta，因此不再生成独立 Threads 策略组。
  // Pixiv / LinkedIn 继续保持原来的独立策略组。
  // ============================================================

  const added = ["Pixiv", "LinkedIn"];

  added.forEach(name => {
    fixed["rule-providers"][name + "_Domain"] = {
      type: "http",
      behavior: "domain",
      format: "mrs",
      interval: 86400,
      url:
        "https://raw.githubusercontent.com/" +
        RUNESTONE.repository +
        "/main/MRS/" +
        name +
        "_Domain.mrs"
    };
  });

  const serviceIcons = {
    Pixiv: "https://www.google.com/s2/favicons?domain=www.pixiv.net&sz=128",
    LinkedIn: "https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/png/linkedin.png"
  };

  const addedGroups = added.map(name => ({
    name,
    type: "select",
    icon: serviceIcons[name],
    proxies: serviceProxyChoices.slice()
  }));

  const afterSpeedtest =
    fixed["proxy-groups"].findIndex(g => g.name === "Speedtest") + 1;

  fixed["proxy-groups"].splice(
    afterSpeedtest,
    0,
    ...addedGroups
  );

  const beforeServices =
    fixed.rules.findIndex(
      r => r === "DOMAIN-SUFFIX,youtube.com,YouTube"
    );

  fixed.rules.splice(
    beforeServices,
    0,
    ...added.map(
      name => "RULE-SET," + name + "_Domain," + name
    )
  );

  const groups = fixed["proxy-groups"];
  const available = new Set(groups.map(g => g.name));

  const regions = {
    JP: "🇯🇵 JP",
    SG: "🇸🇬 SG",
    HK: "🇭🇰 HK",
    TW: "🇹🇼 TW",
    US: "🇺🇸 US",
    UK: "🇬🇧 UK",
    MY: "🇲🇾 MY",
    AU: "🇦🇺 AU",
    IN: "🇮🇳 IN"
  };

  const order = {
    "🔘 PROXY-Gate": ["SG", "JP", "HK"],
    YouTube: ["JP", "MY", "TW", "SG", "US"],
    Spotify: ["MY", "IN", "JP", "US"],
    ChatGPT: ["JP", "SG", "TW", "US"],
    Claude: ["JP", "SG", "TW", "US"],
    Gemini: ["JP", "SG", "TW", "US"],
    Google: ["JP", "SG", "HK"],
    Github: ["JP", "SG", "HK", "US"],
    X: ["JP", "TW", "SG"],
    Meta: ["SG", "JP", "US"],
    WhatsApp: ["SG", "JP", "HK"],
    Telegram: ["SG", "JP", "HK"],
    LinkedIn: ["SG", "US", "UK"]
  };

  if (RUNESTONE.personal) {
    groups.forEach(group => {
      if (order[group.name]) {
        const preferred = order[group.name]
          .map(k => regions[k] + "-Auto")
          .filter(n => available.has(n));

        group.proxies = [
          ...new Set([
            ...preferred,
            ...group.proxies
          ])
        ];
      }

      if (group.name === "Apple") {
        group.proxies = [
          "DIRECT",
          ...group.proxies.filter(n => n !== "DIRECT")
        ];
      }

      if (group.name === "Apple Push") {
        group.proxies = [
          "DIRECT",
          "APNs-Fallback"
        ];
      }
    });
  }

  // Never silently shadow a node with a generated group or built-in outbound.
  const reserved = new Set([
    "DIRECT",
    "REJECT",
    "REJECT-DROP",
    "PASS",
    "PASS-RULE",
    "COMPATIBLE",
    ...groups.map(g => g.name)
  ]);

  if (currentProxyNames.some(name => reserved.has(name))) {
    throw new Error(
      "Runestone: node name conflicts with a generated group or built-in outbound"
    );
  }

  if (
    groups.some(g =>
      Object.prototype.hasOwnProperty.call(
        config["proxy-providers"] || {},
        g.name
      )
    )
  ) {
    throw new Error(
      "Runestone: provider name conflicts with a generated group"
    );
  }

  const knownOutbounds = new Set([
    ...reserved,
    ...currentProxyNames
  ]);

  if (
    currentProxies.some(
      p =>
        p["dialer-proxy"] &&
        !knownOutbounds.has(p["dialer-proxy"])
    )
  ) {
    throw new Error(
      "Runestone: dialer-proxy references a source group that routing replacement would remove"
    );
  }

  return fixed;
}
