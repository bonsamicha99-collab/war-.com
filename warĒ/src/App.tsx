import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNow, format } from "date-fns";
import {
  User, Search, Menu, X, Heart, MessageCircle, Share2,
  BarChart3, Eye, Edit3, Send, Lock, Camera, UserPlus,
  UserCheck, ImageIcon, Copy, Bell, ArrowLeft, Trash2,
  MoreHorizontal, Flag, MapPin, Calendar, Ban, Clock,
  ShieldCheck, ShieldX, Bookmark, Settings, Sun, Moon,
  Globe, Languages, Archive, Flame, Shuffle, Radio, Mic, Square,
} from "lucide-react";

import type {
  MediaType, Post, UserAccount, Msg, Notif, ViewRecord,
  EngRecord, Period, Conversation,
} from "./types";
import {
  LS, DEFAULT_AVATAR, MEDIA_KEYS, MEDIA_TYPE_KEYS,
  MEDIA_I18N, MEDIA_ICON, DURATIONS, REPORT_REASON_KEYS, createUser,
  APP_VERSION,
} from "./constants";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { uid, fileToBase64, isBanned, isRestricted, timeLeft, generateAvatar } from "./utils/helpers";
import { Modal, CloseButton, RoleBadge } from "./components/Modal";
import { SearchDropdown } from "./components/SearchDropdown";
import { GrowthChart } from "./components/GrowthChart";
import { PostCard } from "./components/PostCard";
import { LANGUAGES, t as translate } from "./i18n";
import { SEED_DATA } from "./seed";

const WARE_E_LOGO_DATA_URI = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAP0AAAIACAYAAABJpmoSAAAz1UlEQVR4nO2deZhsVXW+3+47cC/zRUBlDJMoAoIoIoOaEAloRBxiBpEpMgmixhH8xahxjhoJIEQTFY2iEIeARkVUwIHBBBVRQRSUUQaZhwv3dvfvj72/nN2nzjlV1V1VXeec732eerq7eu/q6lP7O2vttfZeG4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGjAET8WGMaTgTwKKKn40xDSK17IuBJSW/M8Y0gMn4dUPgNOB3wG+B7wLPib+z8I1pCBL8OsBPgZncYzXwx7GNXX1jas4EwZVfBJxNEPkjwFR8PBKf+wHh5jBZ/DLGmLqgefvHCOJ+lNlWfjo+7gQ2jW0tfGNqyuL49aVkgp+mWPS3ACtie8/tjakhmpv/CbCSMG/PC34GWBW/fjrXzxhTI+SerwBuJoh6ik7BTxFuBNcBjydYeLv2xtQMBe7WJqTjFJ3PC36aIPpVwB6xrwVvTM2YIAvcKVIv971I8DPAwbH9YowxtUPCPYbiSL0ErxvBIbl+xpgaIeG+jMzCFwXudCM4MrZfgjGmdijivhlwD7Pd9yLBfzS2t+CNqSFaRfdY4ErKI/Vy6c8HlhJuFM7HG1MzFKkH+D7lgTtF778FLMN76Y2pLRL82ykP3EnwVwDLY3un5oypIRL8G+lu4e8AtontveLOmBoiwe9JJu58pF7z+lXAs2N7C96YGiLXfDvgRrItskWLb1YCB8T2zsUbU0MmCdZ6BaHyTdESWy2+mQYOjP2cmjOmpsg9/w/K5/EK5r05trXgjakpEu/JlAtez50Z2y7GqTljaokEfyzdBX8WWVlrC96YGiKXfnfgAYrX1EvwX4ttJ7HgjaklEvxTgLspXmKrQN41hPLWLoRhTE3RUtk1gV9QHKnXDeBuYMfYz4I3poZoTj4JfJHiebxc/LuBp8d+zsUbU1MUuPsk5YJfBTxEVurKgjempki8B1O+iUY3gaNjW+fijakpCtw9D3iY6kj9h2NbC96YmpJG6nXUVD5SL8F/JOnj1JwxNUQR9+Vk1W/ykXoJ/guxrQVvTE1RpH458G2qBX8VsB5efGNMrVHg7iyKA3e6AfwO2Cq2dS7emJoiwR9NseA1p78J2Da2dSEMY2qKBH8YxdVvpuNz9wG75voYY2pGWu5KVW6KBD8D/GWujzGmZmg+/hjgWmYLPF1tNwO8Kba14I2pKTqYYiPgJ1RH6k+Mfbz4xpiakh5M8S2K19Tr54/FdrbwxtQYWex3Ui34iwnHTrnUlTE1Rhb7zRQLXi7+TwhzfXAu3pjaIsE/j+LUnAT/K8JcHyx4Y2qLFtJsC9xGEHi6iUYHVdwP7JzrY4ypGVofvzXhJJr8rrk0Vfey2MeBO2Nqik6iWQz8D53z+DQXf1jsY8EbU2Pkon+U4sCd1tgfE9s5F29MjZHF/meqU3Mfz7U3xtQQWezjqRb8t4E1cC7emFoji703wX3P17dT0E6CBwvemNqiOfzTCHXopykW/BWECjngXLwxtUWpuS2AO+lMzen7B4AnxT7OxRtTU3T0FMCFdO6ak8V/lLAiDyx4Y2pLehy06tvlc/GrCeWsJXhH6o2pMYrU/zud9e3SxTeH5tobY2qIBHwMxQUt9fPpufbGmBqS7ppbSWdqLj2UQktxnZozpqZI8PuSBeyKUnNfje3SQJ8xpmYo6r4RcCudkXp9fy2wAUHszsUbU1NkrdcAvkOn4JWLv5dsX7wFb0xNUUHL5cAFFKfmZoB7gD1iH+fijakxiryfSXlq7iHCwRXgXLwxtUaCP5bq1NxRufbGmBoii30ImUufRuol+A/Fdha8MTVGgj+I4gq2mtOfkrR3as6YmqIg3NbAH8gq1uYF/6mkvQVvTE1Rmm1D4Gd0puYk+KuBtcm21RpjaogEvAHwYzpTc7L2NxLq2KuPMaaGKBe/mGxffBqpl+BvAZ4Q+zgXb0yNUeT9AxTn4lcTcvHPjO2cizemxuQPl8xXvpGLf0Rs59ScMTVGAj6B4ly8BH9SbGcLb0yNkYD3IczZy3Lx74ztbOGNqTEKwm1DiMZPU5yLPy+28+IbY2qM0mzbADfQWbJac/orCem7SZyaM6a26DTZdYFf0pmLTwW/UdLHGFNDVLIa4HMUL76ZBq4HHhvbORdvTI1R4O7DFBfCmIrPPT3X3hhTQ7oJXm79Ybn2xpgaks/Flx1K8bexnV16Y2qMLPZehOOlygphvDa2Wzri92eMGSCy2LsRTpPNHx8twX8+tluCc/HG1BYJ/qmE8+LzuXi59N8F1sKFMIypNcqrbw7cTPmhFBcBy2JbC96YmqJTZRYD36N88c0NwGNiHwfujKkp6TFSn6X8UIop4FmxnQVvTE1R5ZsJygW/mhC8OzD2cS7emBqjXPzJVB9K8Re59saYGiIBH0om8KLU3Edy7Y0xNUQu+n7ASsor3/wnYf7uffHG1BgJfn/Carv84ptU8NoTb8EbU1MUdd+TzH0vKoRxEdnCG++LN6amSLyPI5S6Klt8cwewSWzr1JwxNUWCX0qw4nnBy9o/QFaj3oI3pqZMxMcawPmUF8K4l+D2g3PxxtQWzcmrBK+5/fNiH6fmjKkpWm0H8EWqF9+oRr0tvDE1Rhb7XRQLXhb/tNjOuXhjaowEfzTFq+0k+NNjOwvemBojwb+C2SWq84K/MLbz4htjaozm5C8nS8ulglea7iZgM7z4xphaI8G/lGLBKxd/C7B9bOtc/NzQASBL4sM3TjNyJN7dgYfpPFhS++LvA54S2zpSPzfKBO4pkhkZEvymFB8smc7jD4ltLfi5IcFPAM8H3g78PbBH0sbiN0NFgl8B/JjO5bWp4P9fbGvBzw1dtycDlzL7Gs8A/xbbODBqhoaszvrAj+hcbZf+/LbY1oKfG7puOxM2JOnmuoqQDtWN9n2xnWMlZuDImmwA/A/Vgv9k7ONc/NyQ4HcEbqP4Wk8RhH8PsHFs72ttBobSbMuBH1It+J8Aa2PBz5UiweenT/nsyJ/GPrb2ZiAoVTQBnEPx8loNyqvIzot3Sql/ylz6IsFL9FPA3rGfRW/mTbqB5l8odzNngF8TimWABT8XdJ13Am6nu+C1JuK3BA8M7FmZAaDltW+gXPBTwEPALrGtA3f9k0bpu7n06RqIGeCvYl9beTNvJPjXUzwI04H3itjWgu+ffubwuu5a9Xhi7GvPyswbDcTXkVn4dHntNJnVPzLXx/RO6tL3OofXzVaHgdjCm3mjgfgaigWfBvKOim1d+aZ/+nXpNYdfBbwg9vV1N/Om2465dF5/cq6P6R1dsx2A39Ob4HXtXxj7WvBm3shN3JdwIEWR4GXhv02228sR4/5I5/C9CF432RuAZ+dew5g5k+aH72J2Ki4/+C4mLL5RxVvTO6nge0nL6ZpfAmyRew1j5ows/GaEnG/RQNTPPwTWjO0dMe6Pfl16eVXfI7vmFryZNxL8FoTFNUUDURb/JuDxuX6mN9Kg3a30buG/T/CqwNfcDAANxC2A6yjPxas4xj6xvQdff+g670P3tFy69uHLwFqxr70qM28k3M3JLHx+tZ3Evho4KLa3e9kful7PJxzfVRQrKRL8PyWvYcGbeaNBtBnwK8oFvyo+DortLfj+0PU6mEzMZYKfStocH/tpk5Mx80KC35hywadBpGNje+eE+0OCP4HO2EjZKrsZ4LjYz6lQMxBUBGMdQgqom+A/HvtZ8L0zQXa93kanqMsW3awEjoj9fL3NQNCe+EXAuZQLXs99iWCtXAijP2Th/4HsepYJXtf6OnxyrxkwEjyEMla9CH4CL77ph7TugCx8/livomt9LSG2Aha8GSByF99HueDTxTeaBjhq3BvpTfXtlF/j/PTpakIJcbDgzYBI55fvpbvg7wK2ZfYgNtWkN8b3013w+t33yKoM+VqbgSHr8W5mW5h85HgGuB/YK7b3IOwNCX45cBa9z+H/HViWew1j5o0EX3ZOfBpVvg8Lvl90nTYkbECqsvBpwZF3x36ePpmB0atLny6+Uflkp4p6Q4J/HKH6b9lNNZ+ue1fS3wFSMxBSwculL7M+GqSvie0t+N6QB7UxvQlev39d0t+CNwNDA/IfqR6Mev60XD9TTSr4n1F9U1Vw9G7gubGfLbwZKBqQb6Va8Bqkp8f2nsP3Rlr8Qha+TPB6/nayI7rtSZmBogGpUtVlEeQ0egy2PL2i67s/3avd6BrfSqhClPY3ZiBoQL2W3gR/CSFqrIepRhb6cLJr2E3wPwC2if0seDNQ8qWqiwpZpoP0VmBrnC7qFV3fvyULzJXtlNN06jPA0tjPUyczUDQgD6da8BqktwBPin0s+GrSFYlH0pl6K8vBfyrp72tsBooE/zyChSkbkLJMtxOKMYKtTzfSGIf2KlQJXs+fGvsswoI3Ayatt1ZVfkmll6bx4pteSZfVnk1vHtSjwNFJfwdGzUCR4Hch5H/LBJ8Gld4c+1jw1cgDWg58l+q0Z1r4Yr/YzwE7M3D6KaEswb8919cUI8GvTTi5p1/B+4ZqBk4q+G55Yg3W9+T6mmJ0fZ4I/C+9rbK7Adg79rPgzcDp51QUDdbLkr6eY5YjwT4XuJPebqbfxgd+mCGSWqFuLr2ev4ZQfslR5HLS0lYH0H3RjQR/Ps7BmyGSuvTdLLyCeb8ENon9LPhi0hz6wYTTeXWoR1EGRM9/mVD4wlWFzFBIBX8b3QW/mnBjsNtZTbr0+EPMFndZynMGeEvyGp4umYEjwT+J7i59uhrsZbn+Zjbp5qLPksVAqhY1zQCHFPQ3ZmDIQj+RsGy2SvCpW69TUSz4YnRdlwGfo7eU3BRwaOy3FAveDIE0St/rUcbTwKty/c1sdF22Ay6lOiWn538HPCfX35iB0k9aboYQfJohK4ThXHExui5PJVvf0K182E/IgqEWvBkKaVquF5dev/sB4Uw65+KLkUu/N1kOvpuF/wmwUexnwZuhMFfBXwKsG/s6NTebSbLr+gYyC161KWmGULd+vdjP2Q8zFPqJ0mvQTgM3AStiXw/O2aQ3wA8w+7pVZT7eVvIaxgyMflbapYtEpoA/y72GCegGuAL4BN1Tcvr+pNhvMRa8GRIanE8AbqY3wT9KCN69JPcaJqAb4ObAz6mev+ta3wv8TdLfcREzFFIL34vg06jyG2PfpZiUtMbAr6nOwetGcGNsD76BmiHS7xw+/f25wBqEFJQtUiDdNHM44Ty+qmsqwV9HyNmDU51miGhwbk9vUfp0kH6NbAmoBR9Ir8WrKZ6rF13Lb5AdD+2YiBka6Yqwm+hN8Ao+3Q/8UexvNzSg67kW8HGy61mWkkuP8NKNwgE7MzRSC9/rHF4D9T7gWbG/BR/Q9VwB/JDq65lui1WlWh/wYYbKXFz61BV9eezveWdA1/NZwNVUB+x0nVcBfxf7eZecGSoS6hPo3aVPBf8xgkWy4GcXvfgLej9a6n7gT2I/C94MFbni/czh0zYXxP52Q7NrOcnsohfdBP8b4Jmxr2+cZqhIqC+k9zm8os6rYp/t4uu0fR4vd34dQqkqXcuiFXapq/8NsgpCjtCboaIg0Q5kW197EXy6Bnyv+FptFnyaf9+LbMFN2Qq7dNPMl8muXZuvoRkBad74Z1QHmcrc+vfG/m22Tml0/cVkx3aVCT7dTPNhsmOlPDUyQ0dWZVfgQard0PygnQF+Qcg7t/kstNQyn0rnNSq7Wc4Afxn7tfn6mREj6/xKqi1T0cCdAnaL/dvqkur6bU2Yk3ebv0vwD5JtQvKmGTNSNGgPpnfRq02bj59KXfG9yIKfVddP06YryDbNtPHamQVGg+6vCVaom+i1WuwO4DG0cx6aejVvJXPjuxUDnWF25SAL3iwIcivXBO5hdt30ooei+x+O/dqWS9b/+1jgPLrP39MI/acIaTyw4M0CI0v9XjI3tGhOqsH7AGGbbZvWg6cezbMI5+7JgpfN39MbwWtyr2XMgqMB/R/MdkkfjQ8N4PvJjjpui+BTd/5VZNeiaiqk390LHBH7OmBnxor0cMN3EQZrfiBfSbYIpy3uqf7P9YCvklnwqilQuqR259i/rdkNUyM2AI4BXhsf+5EJoA0WPp267Ec4VbdbOi5doXgRoe4dtC/uYWpGt2h8GwSvm9sE8E6y4GWVO5+usPsQXlJraojWkS+JX9uwxTM9bGIHssU2ZWfA5wOcjwInxv5tTGUaUytSi/xK4C6qMxn5+fsdzK4W1PQbpDG1ZYJszr0lcA6dFrzb/P1S4MnxNdoS4DSmlqTW/RVkhUOqcu/5+ftngOUFr2eMGSPS9ORGwBl0uuvd3PmVwPHJa1rwxowpqfv9YsIBEt1ScXnB3wzsG1/D83djRshE7lFFmnd/HMEt79W6p+vnL8D5d2NGTlm13aKjs1JXHuBQ4HZ6W1mX9wBOAZbF13HAzpgRkQp4CSGItjzXZrKg7U7AZ+ktMl/kARweX8f5d2NGiES8BaGAxzWE/PjtwGXA28luAPIE1iSc476S3iLz+ZvCT8k2GHnDjDEjRNb1KOB6ysX6I0K9PwhnuF9Df9Y9TcedA2wYX8vuvDEjREUjtyZzuR8hE6iWyWqN/BXMDtT1Wuwzdeffkvx9p+OMGTGy8hcyeyVcmaVOo+7dAnX51XU3AM+If8/pOGMWgMXxsSVwJ7Pd715SbL248/r+TGCr5O8aY0ZM6lYfQu/z8l4feq37gXeU/F1jzIiQS789cCyhko/m7/MVe+r2XwfsGf/WYpyOM2ZBkPAOJFtIM0jrrhvHF3B1WmMWHLnWe5EJtdez9Xp151cSDvfI/01jzIjRGvr1CRa+n4Bct2CdXud7hNV54PPjjFlwZHGfT2dkfa6PNL13EmGFHtidN2Ys0NLZUwhWfj5ufZp7/yXwvOTvOFhnak0TB/DDzM/tniIr7HkK8Gzgv8nWzk/P9w0as5A00U1dzNyFOUOYJtwKHE04b4743Or5vzVjzCDRnP4ZzG1OP0Vw6c8glMHSazpYZ8yYor3qawGX01+6TjeIW5LXcyrOmBqgGMVGwLX0bvEVtDuNbD5vTCNpWiBvmiDaO4B9CHn1SbrP8Wfi1yuT741pJE0TPQTRTgK/B/4EOIBwI+hFzGsN8X0ZMxY0UfQQLPtiQsT9aroH4/T7lcN8U8aY4aJlsjuQLbgpW4gzAzwAbBL7OmJvGktTLb2QqHthFWELrjGNpumi7xen6UzjsegzXKLatAKLPuMevNTWtACLPhP6V4AHCRbfuXrTWCz6jEfjV7v4ptFY9Ma0jDaIvtf/MX+QpTGNpA2i36DL73UNrohfPZ83jabJotf/plNjyxbpKDf/9S7tjGkETRa9AnKbxa/dLPiaXX5vTCNosuhFr9F4W3jTCtog+l7wPN60Bos+oFJbxjSetg90ufTXEY6y7rXYhjG1xaIP/A9wNyGSb9GbRtN20Ysl3ZsY0wws+oCtu2kNFn3AojetwaIPuM69aQ0WfeAPC/0GjBkVbRe9VuudGb/azTeNp+2iF1ML/QaMGRUWfcDVckxrsOiNaRkWfXbSjTGtwKIPrv3ShX4TxoyKNuenZwiCvx24AW+2GRbawajr289RY2YItFn004QNNr8GfkNv59ib/pDQ89mRSTytWjDaLHqxBEfvh4FuopPAc4GnAw8BFwBXLuD7Mg1GO+dOI1iUVcw+onp1/HpZbOf4xuDQtdwUuJDOo8FPI3w+cvvNCLGlN4NGIl5BEPy2hBvsRPL7VwH3A28hc/XNiGiDdes2oDzgBstigjV/H0Hwq+Jzi8jKjU8DJwCPj9/b2o+QJoteYl6jSzsX0BgciwkiPxw4imDh89dXLv1y4EnJc8bMC1mOtQjpOEWQi+b0X4ptPfDmx2R87ExIg66i85qn8/oZYK/Yd1H+xYzpF4n+McDDzB5oeiiwd3Bs6/jG3EmrCV/B7JtqkeCngPuAjZL+ZkQ03bpp8FXR7femO4sIYv4YsCvhmpZZ79WEcXcKcAcuRmoGhCzHBsADVFv6v45tbennhq7bn1Nt4dPffQdYG6fszACx6EeDrPnOhGnUajqvc17wPweWxX4W/ALQdPfeDA/N45cBZ1At5JnYdgo4EliJ3foFw9bNA2+uTBK8pY8DzyRY8qLxpMzJBPBi4IexnWMpZqD04947et8/ulZ/TRDvo5TP43Wd/z7X15iB0ovopwgD9s9iW+eKeyOdx08nj6p5/BcInsFiPI83Q6Kb6LVo5EYs9n6QcDcEfkK4pmXReln4b8e+E1jwZoj0Kvrf4WBmP+gG+SWKdy7mr++9hPX3E/jmaoaMRT94NBd/LdWCn46/u4sQ4AML3owAi36wSLT7kF2/snm8bgYHxD4O3JmRYNEPjkmC6LcCridcu7KNNBL8ybGvBW9GhkU/GNK5+GVUL7OV4D8e2ztSb0ZKr6K/Hou+Cu2Ffz/hepXl43UjuJJQv2ARvq5mxPQq+t/jwVmGXPPD6S1SfwMhUg++pmYB6CZ6DeBPx3aOLs9G12NXwjHeZQUxFKl/ANgp19eYkdJN9HJTXxvbuWRWhirgbAzcxmxrXjaPPzr2deCuBrTdDVtzod/AmKGdcypTvTFZ0Ys82mDz/4B/xZtozAKTlsuqsvRvie1s6QO6Dh+leh6v5z8b29ulNwuORL8eob66Rd8dCfcFVAs+jdSvT7DwbfcYa0XTP6z18TyzFxYR5u3PJuyIm6LYeuv5q4B9gXvIdtmZmtBU0afLRpeRFXEwnaiizTJCNmM5xTvidCjFo8BLyYpaWvA1o6mi14DdNH4tG5gzI3gv40xa8urLwBaEG0DRuJiJzx8NXEPwoPKn0Zoa0HTXt5uou51+03QWEebopwH7U17yahUh7nE08CkcqTdjiAJzb6J4+ejq+HhJbNfG6LPE/QqCJ1S2xFbPn5XrZ8xYUSV6RfEfANaJ7do238/Xqi/bKqtI/XcJR4R5E00DaOqcvhcmaKd7P0kQ8waERTUSeF7MitRfRrg5PEh2YzA1ps2ih/YNYJ0oswI4H9iEIOT89EbPPQIcShC8I/UNoe2ibxtKz50J7EbxmXPpqruX4Eh947Do24Mi7m8krLoritRrHr+IUNP+azhSb2pCL4G8Bwlr86H5wSmJ+9VUV7/Rdfqn2N7Lk01tsOgzJPhdyFKVRZF6rbU/J/ZxpL6hOOfabBSp3wL4Yvy5KFIvV/984GXJ820LdLaCNs/pmz6gtX5+feACYGuChc9/5lMEwd8OHEZ2U2j69WktbRb9Iprtvmrn3MnAdpRH6hcB9wEHArfi1JypKVVzepV++jVhlRk0T/z6/z9A+d541bdbCewZ23u6Z2pLleglgDNybZuC/p+/o7pstZ5/XWxvwbeENrv3TZyzLibc1HYH3k35rrnVhJvDKcA/41x8q/DdvTlom+yuhEU1a1AdqT8DOIFs7m9aQpstfZNQBdutgG8Szo9X0YsUCf5i4FiC4OXum5Zg0def1JJ/AtiI4rLV0wTB3wwcQpazd6S+ZVj09Ua5+GlCRZvnUDyPV327W4A/JhzcqedNy7Do681ignA/SbDeZYJXtP4lwLVJP9NCHMirL0sIkfrjCCvpVMcuj9z644FLk36mpdjS1xOl5p4LfIjq1Nxi4G2EaL0Fbyz6GqLU3L7AucBSsoo4KasIgv8g8I9kNwrTciz6eqGc+o7AeYR69UWpObn63yMc3eVcvPk/mi76qmBV3XLTKnW1BvA5wkk0RQdTTBEE/3NC4C7dO29MY0WvAb52RZs6BTGVU18KfAXYieLz5lTQ8mrgTwlHTymlZwzQfNE/Pn4t2kV3V67tuKL3voggeJ1EUyR4gDsJNfB+j7fJmhYhoXydzppwcnd3jW3G+cY3QXYU9Jcp3zU3TfY/Hhj71smTMWZgXMnsPfSp6J8U24yz6JV3/yC9Cf6Vsb0Fb1rJBHAD5aLfIbYbV9EvjV+PoLwQRvr8UbF90+oDGNMzE8BvqafoZan/imx6UlTBVpb/g7G9BW9aTV1F36vgZeEvJIjdJatN66mj6CX4F5C976rTZC8C1iTbbWdMq6mb6JWCexqhOu0Us993XvA/JSvsOS7/gzELSp1EL8FvBlxPZ5oxX8n3buCJub7GtJ66iF5/fz3gCqoFP0WYy+8f+zg1Z0xCHUQvK70C+BHlgp8m/A+r8eIbY0oZd9FL8OuTCb7sUArdCA6KfZyaM6aAcRa9/uY6wGWUr7ZLn39V7GPBG1PCuIo+ncNL8GWr7ST4U2MfC96YCsZR9L269KngzyH8L00/cNOYeTNuou/Hwuv5L8V+ReWwjDE5Jgj13cdB9Okc/lKq5/AS/Nex4I3piwnCcdQLLXq59OuRCb7MwitKfzXhpJqJEbw/YxrFVSys6FPBX05vgr8b2D7X3xjTBbnD36FzwcuoRC/Brkt3C6+b0v3Anrn+xpgekJA/x8KIPp3DX0L1HF6CfwDYO/bzajszNJo6X9T/9dv4dWaEf1vFKNcDvgXsQbjplB05NUmw8PsB3ycIfvVI3qlpJU0Vvdz7++LXUYleh0qsSzgn/hmUHzmlk2TvBw4AfogFb0ZAU0UvRln+eTFB8JsQLHyV4GcIgp8irKf/AcETsODN0Gm66EeFLPRuhGo2u1Mt+On4OJgQbPQ5c8bME82f30RnEG3QgTz9rYMI04my7bH5HXOqXuugnTEDYBSin0j+TnpmXJng05TdO2I/C96YATFs0aeFKF9GVtWmqKZdXvDvif1cvdaYATJM0Wu32yLgfclrFlWtze+Y+3B8DQvemAEzLNFrlVx6tlxZXfq84E9NXsOCN2bADEP0mn8/DjgvvsYjlIs9/bunxb4WvDFDYtCil+D3Bm6le8AuncOfmryGBW/MkBiU6CfJXPr9COvjqzbO5HfMnRz72sIbM2QGIfp0l9spSf+qCH2ah3938joWvDFDZr6ilzu/GfB5MrFXBexSwb8h9rfgjRkRcxX9ZPLzbsBNZO58N8Hr92+P/T2HN2aEzEX06eq4E4GH6W3+Lnf/YeAVsb8LYJixpenLQGcqficrrMKTqwnu/CeBP42/m6b6Gmk//EPA8wlnxXt7rDELgCz9mym39NszW9CHADfQ24KbvIV/Tu7vGmNGjMT3GjpddIn1+bHNVsDZye+7ufNpmwex4I0ZCzRP34lg5VOrnabUXgncS3YzqErH5fvfCewT/07Tp0nGjD2ar69LKEeVuvV6PEynkHu18BcD28W/4aCdMWOADol4LNkquqI5ei9zdz0UF/gasDT+HQvemAVGW17T3HuZpe9V7Omim/8izN31d4wxC0h+Zd3OwN8DK+lP5EXz9xng9cxO8xljFhBZ3bWAI4BvUH64RL+CXwX8TXx9HyZpzBggEb6UcPBjUeCt34f6XQ48Jb6+l9Uas8BoXr0MOJPZFrqfAF36mCIT/KXA+vFvOSVnzBggIb6FTOy95Nl7mb+/AUfojRkrJMRnEvLtjzA3y64An+b/vwFemPwdu/PGjAkS/QeY39w9te7nApvH1/X83ZgxQ4L8JcFSz8Wtl2dwF2GKIDx/N2YMkeh/TBaA6zdgtxr4CrBrfC1XuTFmjJE4f0H/ll4W/iFgzfg63iFnxo0JZp+kNDDqurJM7/tcwkWZy5HUM4TFPJO46IUZH1SBOTVUA80g1VX04ouEyPtcha/adsaMA5Nknuva8bE0/uypJ9nd72Bmr6RLH0Vuv9z7B4HHxNfwBTULjQzwloSSbXfGx2+A43NtWo2E/5dku+m6zeVT0W8Y+1v0ZiFRFeatgFsoHr863tyLxcjuftsAxxFKX30B+E/gWYTad2mEPxX9+rGvRW8Wigmy1Z9fJoxNLTbTtm55rTvGdrb4VN/9tmS22LUoZxp4eWzj3LxZKDT23kEYm0W7Q3XuwmG5PvP6g3Vnimzba7rnfYoQoc8zTbhRbB1/tqU3C8EiggHaG3hj/L5MkwNL3zVF9NAZhVcktCo6/+jw3o4xlSjjtC7wJWB5/Dkv7Jmk7VXxuXllnNowN5CLVIQtvFkItC18EfAZYCMybzXP6tjuHOBH8XuLvgtVm2cserMQ6BSko4EDCYIviktNEVaLXgIcywAE33Q0B9oIuJHZwTwFS14f23oZrhkVEvdehHGYP5ch3R8yA/yBMIZhQEa6yZZeyxfvAP43Pqe7pCz8pklbY4ZNeh7D6QRjU7TRKxX+4YQxbCvfI3Ltv8rs/fO6i95As298ZryQlf881XUg5InqFOQmBdyHji7WeRSL/ndY9GY0SPDHUC14Pf+Z2F7nLJgekejPxaI3C4cE/wSyWo5F83gJ/jzCKj1XcJoDEv3XsejNwqB19WsSKj2VFX3Rc7cT5vzqa/pEd9ij8JzeLAzKDH2I2WMwvxlsFeEE5WfF9t5YM0d04fZm9gXXnuUpYL9cW2MGhTzNl1O+rj516w+K7T0W54Eu3r503mV1oR0hNcNAbv2TgdsoP4BF4/D02G/oa0ba4tpWLcV1qSwzaLQwbBr4d2Dj5PkUbbD5L8KKO63UGyptEX3VDiVvujGDRjs8PwI8g2z9fMo0QeS3ASeQbRDzQrF5IrFvAPyW2UE8uVUnxbaeR5lBoHH0Z3QP3N0F7BDbt8UAjwRZ+B8xW/T6MLRE1xfdzBeNoU2Beygvzy6Dc0xs73jSgJG1v4Ji0V8a21n0Zj5MEMS7DPgm5VZegn9/7OfNXkNAlv5nFIv+svh7i97MB4n3JMqX2WrMXR7b+lSlISExf4PZFz7/AVj0Zq5oHr8/oahl0XZZrQv5NbAZWUrPDAHNl1QVV3dgzbceBHaKbfwhmH6ZIIyb9YBrKV5mm87t94r9Fixw3KZBnv9fJwgfwpqE6L6eM6YflGo7C9iW4EHmx5qeOx74AcEQTY3wPbYOWfpX0jnXkou/4HdfU0s0to6nfB6v586ObT3GRoAu8gsJc600omrRm7misbIDmfuen8enweL18VbZkZHWwb+ZbI6V3oU/Gts4X2p6QUG4dYBrKM7Hq/z6SrLzFcZiOj0Wb2JEVFnxzUf2LkwTUL26dxEKY+TLV8vKTxF22F2Ha9yNFFn6JYQCg0WW/vOxjS296YaMxxGUb5fVuHp3bOtxNWK0Im8RISdftEDn+8AatMvzMf2jo9N2JBiQou2yGlPnEsaUa9wtEFot9VbK787bxTYWvilChgMy45FfZluLkldj94aGTNm8XjcCY8rQdtlTgKfTuV1W08YHgBcD9+F5/IIiS/8eOi293LNdY5u23QhNdyTuA+i+keY1sa3n8QuMhLwn4cNJc6q6AfxzbONdTyZFY2djQuFKraEvEvwnY1uPoTFAgZQVhLxpauEl+g/GNv7AjNB22aXAf1M9j7+OsKRbwb6xpW2u7JqUi3o5Y/5hmZGjmnXHEVz7/OmyEv5dwAuAh5LnzQKjtN36hFr3qaXX1zvJIq4Wv0nLp6+meLusvERXwBlT9IF8nM4ttjOE+drasY1F326UnlsfuJLi7bIaP44FjTES/ZkUi/5+4HGxjUXfbjRWPk3x7jndAH5JWH/vCjhjij7IU+n8IPX9cbm2pn3kj0LLL+TSRpp7CBVwoH2xsdqgD+apZB9cfm72qtjGom8nEvwfETy//DjRWJkGDsv1qQ1tvENN0+mK6edt4ldHX9uHKilNAl8hxHfyY2U1Ye5+CvApXAFn7NENbjtCXbz0Dp6eYuu5WTuRd/dBiufxys//kHBDcEGMmiBX7AJmf5BpYMa0j6KDTlOjoO8fJrj+0E4vuZbow72Y2aKfjt/fR9hMkbY1zUYr6Laj/HRZLd1+UezjmE+NkJDPoHNJpdw5f7DtYYIwR19E+TJbjYszYh+Pi5oh0f8xmXVPP9xp4NWxjT/c5qPPuGj3ZXoDuCi29Ty+hkj0L6Lzrq7vv5dra5pJagAeJrvpp/P41YSVmk+ObT2PryFag/944EZm52El+u/EthZ9c9E4WIusQnJ+ma3Gw4tjH3t+NUbu2VXM/rBVxlh3dh1XZJpFWvbqPKrn8afFdhZ8zSk7ujr9/imxra1989DGmKMpFrx+voLsxu95fM3JH0WUBm+UrnlTbGPRNwt9nrsRPuf8PH6KMAZ+T0jhNdLba9w/1AdFS21nCB/0LvFn3+Gbgzy8FYTt1elzYppwY3gd4QRaF7ZsCLrR7UqI2hYF8y4mBHm8ZbI5yMP7DNXLbN8b23l/fINIT7y5m+IqOjPAprFdm72hpiDBv5rifLxiOVeQLdbxzb5ByKVbk+DC5SP4muvtEttb9PVG8/htgUfo3C6rysh30JIbfaP/uRJmCHf+h4Bz4nPaHjlBcPMWAwfF5xzMqy8a3+sC3yRUtc1vl9UN/wRCzr7x8/g2ij6l6MPVNdmRIP5GD4CGo1Np3kc4Ljp/Ko32x78POCt+7/3xDUXC3p7OPG1aKFPBHM/v6ofm8X9H9br6H+D98a1Aot+M2QMhndffSXZufds9oroha/5UQtmrov3x04Qp3paxrT/jhqOlmGsA36JzZZaswuGxvZdh1od0Xb3OOEhXXSpQu5qWxm3aenfTIpxHgFuS54TcvN3IaqeZ8UfHUEFYgLM5QfDpOFeg9nRCLbxFeB7fGnR3/3OyzTb5vO2vYhvP9epBPh9ftgDnQrw/vpVI9E+j2AWcIpxRtkts11avqC7o83wOofBp0f74KUJJtCfm+piWoM0U6wA/o1P4sgoHxvYeIOOLrPVy4HqKb+L6PJ8T2/rzbCn64L9JcSWdaeBzubZmvNA8fglwPsXbZRWY/VDs48Bsi9Gc7m/onANq4FxCiPJb9OOJ1lIoH5+fx+vnc2M7f44tR3f851NsITQndI208USf34soPk56Kj5uIqzJWIQ/QxNZTkjdlc3r3xnb2S0cHyTexwK305mBSX/eI7a1lTdAFgS6nE7RyzX8AmHAWPTjgebxK8jKnpXN40+MffzZmf9jCWEQnUjnGu307Pr1Y3vndRceCfhfqZ7Hn5VrbwyQuXwHEKxFvhSy8r2HxnYeQAuLrv/rKd9IM0VIw26E5/GmgDTH+wc6K+hoUL2HMHhcRmnhkOCfzewCGPmNNDPAzrGt5/GmEJVI+gSd7qIs/9VJe7v4o0fWemvgt5R7ZTPAK2Nbe2WmFFnvE+k8404/rwR2j+1sPUaLdkUuIzukpOyAClW69WdkKpEV2YbO/fXpgHp3bGcLMlp0vU+neiPNRbgghukRrcNfC/gp5Utyf04YUA4MjQ4J/h8oDtzJxX8A2CS29edjeiLdh61CC3lr8ijwdGafh2aGhz6TfSg+kWaa8Jk8QtginfYxpisS8b5UzxnfE9t5cA0XWevdCKXLtKS26DN5XWzrz8T0hcosrQv8hs5lnboJ/JQQULKlHx6T8bEuWcmrspvw2WS77IzpGwn5TIoDRnIt9821N4MjnTqdTfWKu0uSPg7cmTmhqO/LKLcu08Cn8Vr8YaFr+mmKBa8FOfcCO+H4ipknmkduDNxD5+q8dC3+OrGtLczgkIv+Oso9rVXxsWdsa8GbeSPhn0dxFF/lkw+JbW3tB4MEvz8hIp+P1Kc3gbfm+hgzL+Ti/xXFLr5+viy2t6WfP7LWz6X4kMlU8KfFtr7ZmoGhoNAK4FaKXfwpQsXVHckW9pi5IcHvQjhxJl1wkxf85bHtJL7ZmgEjt/FjlLv4M7ho5nzRdduY4tNo0p9vIhw3rXSeMQMlv1CnaCBOE3Z7rYstz1zQNVsGfIfiqZQ2Oz2Ia9WbIZO6+DdQPMfUAD0h9vEcs3ck+KWUl61Onzs29vM1NkNFFuU1FA9KWfubsbXvB91QlwDfoHgTTTqFOin2s+DN0JGIn0zYS5938dOBaWvfGypoOQn8F+WCfyR+dY07M3IUMPoi1db+JmBNbO27oQDphykXvK7xVYQad97KbEaKcvZ/QfEKsfS5Y5I+phMJ/kjKr6W8qZ8R6tmDBW9GjOafy4BfUh3Jv45g7b35oxMJ/uXM3sOQv45ThIMrNo/tHak3C4IG7HF0t/ae23eSF3y+gm26pn4GeEls72toFgy5l5uSnZVWZKWmgd8RIvmLsLWHTPAHUy14zeNdxdaMDZrbf4zu1v7VSZ82k7fwqjNYJvgjc/2MWVBk7bcjrA8vslhThAF8C6GqbltPVkn3t8vCF9WoT6P3KndlwZuxIi2c2c3an53r0xbSIOZbKHfpU8F/Jra34M3YkdbGf4DywbyasLhkj1y/pqM1CovIpkFFLn0q+AsJGQ/HQMzYIrf13+iea/4VwdK3Ie2UCv6rZMIuEryu2cWEcwbU35ixRIN7a4I1L7NkGtj/Evs12c3X/7YE+BrlK+2KLDxY8KYGaJCfTPHSXEWlpwhr9veP7Zto8XUtHgt8nXLvJy/4ZbGfBW9qgdzYFYT6+GWRaT13M820agq87UOoK1B2A7RLbxqBLNwRVFs3ieDbBOE34WDFSTKvZT+yEldl18CCN41A1n45cAHVVk5urfaFLx31mx0g6RTlI2TeTJGnkwr+Iprp7ZiWIQHsADxM8SaSVPhTBM8A6pmT1v+7FfAfVOfg05udBW8ahdz8d1EdtU7X69dN+GmNgD0IMYoqdz69Dt8nnBcPzQxkmhaiSjCLCAO8ys1P15kfFvuPu/B1U5sku7FV/Y/p7y4kE7wtvGkUsoS7EM5XK8vd54V/aOy/hPEL7qUr5LYmu6HlT/It+9/+BaflTMORRTyJajc/Lw65+uNSZis9pmsSeDPZmX5V1n0q+f1xsb+LiZjGI1f9FLrPeVOLeSRZKm+h5r1pGg7gz8msey+C1/cqVT2O3osxA0cnr6wF/JrehC8xnU9I/8Fot+Tmxb418FFmi71sqpJ6NNcDB8XXaPKSY2M6kFj/iFAzr5uVTH9/DfCi5LWGJX55FKnYtyUsK76XzhtS2Q1LN7RfAJvE17HgTSuZj/BngM8DuyevJ4HO5wZQJHQIYj8FuL/kvZS587L+/wpsEF/LgjetRuLaBriD/sU0A5wDPD33unLHF5PFAfKPyeT3RTeLDQmu+BcIi4p6deXT/+FR4B2592VM65Hw96J34Re1+RpwFNkBjnNhfeAAwo3kltzrV60kLAo83gQ8M75uE/YStA5/YMNlEUEs2wPfBLYkiKzbohxZ/tRlfohQe/8i4MeEz+6/CfNw4s8zhGDcHrH/7oSbzkbAFslrSeTdUoX59/EJQlrytuR/M8bkkGC2Ipvj92JdU8tf5iHcSbC86ePBLq/T699NU3E3EzwF4SW1xnRBwt+SUAiy16BZ3sWWcFdRnQ7U79W+bBVdmdjT1/40oXYAeMGNMX2RBrv+kWylW1ktuV5vBFO5x1xfK11VNwN8h9mBRFt3Y+ZAusz1aYT5eT8BtWE88pb9GsJSWr1PV6o1ZgCkAboTyaL7cvn7ccfn6iHkpxbXEk7e1cpAcCrOmIGSRs43Ad5Ptlc9tcBFZ+fNdRqwis4byuWENfPaFQe27sYMldTqb0RIif2GTuE+Siba/By+aG6/OumTf60bCSv/nlHwXix2Y0ZAfofdeoTS2WcQXP+qSH0vj4eAq4BT4+tukP2p/4szWOwtwR/0eKFltOmil/WAxwMvIBTVfAXBFZ+J7ZfH59OjtiYJAbkLCLX3v0jI6T+avO4iMtfftAiLfjyR+CcIbnrR7/V1PULhSXkEYqag3xJmxwhMC7Hoxx8tiJFlLroJlPVbTBYUBAvdYNE3gfQztKiNMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxJvD/AeTp0NTlq1LtAAAAAElFTkSuQmCC";

export default function App() {
  // ── Version migration: clear stale data when app version changes ──
  (() => {
    try {
      const stored = localStorage.getItem(LS.version);
      if (stored !== APP_VERSION) {
        Object.values(LS).forEach((key) => {
          if (key !== LS.version) localStorage.removeItem(key);
        });
        localStorage.setItem(LS.version, APP_VERSION);
      }
    } catch { /* ignore */ }
  })();

  // ── Persisted state ──
  const [posts, setPosts] = useLocalStorage<Post[]>(LS.posts, SEED_DATA.posts);
  const [users, setUsers] = useLocalStorage<UserAccount[]>(LS.users, SEED_DATA.users);
  const [session, setSession] = useLocalStorage<{ userId: string } | null>(LS.session, null);
  const [messages, setMessages] = useLocalStorage<Msg[]>(LS.msgs, SEED_DATA.messages);
  const [readTs, setReadTs] = useLocalStorage<Record<string, number>>(LS.read, {});
  const [notifications, setNotifications] = useLocalStorage<Notif[]>(LS.notifs, SEED_DATA.notifications);
  const [blockedUsers, setBlockedUsers] = useLocalStorage<string[]>(LS.blocked, []);
  const [bookmarks, setBookmarks] = useLocalStorage<string[]>(LS.bookmarks, []);
  const [postViews, setPostViews] = useLocalStorage<ViewRecord[]>(LS.views, SEED_DATA.views);
  const [engData, setEngData] = useLocalStorage<EngRecord[]>(LS.eng, SEED_DATA.engagement);
  const [darkMode, setDarkMode] = useLocalStorage(LS.darkMode, false);
  const [lang, setLang] = useLocalStorage(LS.lang, "en");
  const [vaultPosts, setVaultPosts] = useLocalStorage<Post[]>(LS.vault, []);
  const [radioState, setRadioState] = useLocalStorage(LS.radio, { live: false, hostIds: [] as string[], activeHostIds: [] as string[], title: "warĒ Radio", nowPlaying: "", startedAt: 0 });

  const me = useMemo(() => users.find((u) => u.id === session?.userId) ?? null, [users, session]);

  // ── UI state ──
  const [view, setView] = useState<"home" | "profile" | "creator">("home");
  const [profileId, setProfileId] = useState<string | null>(null);
  const [mediaFilter, setMediaFilter] = useState<MediaType | "all">("all");
  const [search, setSearch] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [userDrop, setUserDrop] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // ── Modal state ──
  const [openPostId, setOpenPostId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  const [showActivity, setShowActivity] = useState(false);
  const [activityTab, setActivityTab] = useState<"notifs" | "likes" | "bookmarks">("notifs");
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [period, setPeriod] = useState("weekly");
  const [showMsgs, setShowMsgs] = useState(false);
  const [activeConvo, setActiveConvo] = useState<string | null>(null);
  const [msgText, setMsgText] = useState("");
  const [shareData, setShareData] = useState<Post | null>(null);
  const [followListData, setFollowListData] = useState<{ userId: string; tab: "followers" | "following" } | null>(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileMenu, setProfileMenu] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [adminModal, setAdminModal] = useState(false);
  const [adminType, setAdminType] = useState<"ban" | "restrict">("ban");
  const [adminDur, setAdminDur] = useState<number | null>(null);
  const [delConfirm, setDelConfirm] = useState<{ id: string; title: string } | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [settingsTab, setSettingsTab] = useState<"password" | "language" | "appearance" | "blocklist">("appearance");
  const [blockListNav, setBlockListNav] = useState(false);
  const [showVault, setShowVault] = useState(false);
  const [showRadio, setShowRadio] = useState(false);
  const [radioTitle, setRadioTitle] = useState("warĒ Radio Live");
  const [nowPlaying, setNowPlaying] = useState("");
  const [micActive, setMicActive] = useState(false);

  // ── Form state ──
  const [editName, setEditName] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editAvatar, setEditAvatar] = useState("");
  const [editCover, setEditCover] = useState("");
  const [editCountry, setEditCountry] = useState("");
  const [curPw, setCurPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwErr, setPwErr] = useState("");
  const [showCurPw, setShowCurPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [loginMode, setLoginMode] = useState<"signin" | "signup">("signin");
  const [loginUser, setLoginUser] = useState("");
  const [loginPw, setLoginPw] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [signName, setSignName] = useState("");
  const [signUser, setSignUser] = useState("");
  const [signPw, setSignPw] = useState("");
  const [signConfirm, setSignConfirm] = useState("");
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportText, setReportText] = useState("");
  const [draft, setDraft] = useState({
    title: "", content: "", mediaType: "text" as MediaType,
    file: null as File | null, durSec: null as number | null, tags: ""
  });

  // ── Refs ──
  const fileRef = useRef<HTMLInputElement>(null);
  const avatarRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);
  const msgsEnd = useRef<HTMLDivElement>(null);
  const postOpenTime = useRef(0);
  const postOpenIdRef = useRef<string | null>(null);
  const radioStreamRef = useRef<MediaStream | null>(null);

  // ── Dark mode ──
  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  // ── Translation helper ──
  const t = useCallback((key: string) => translate(lang as string, key), [lang]);

  // ── Helpers ──
  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const notify = (to: string, type: Notif["type"], message: string, from: string, pid?: string) => {
    if (to === from) return;
    setNotifications((p) => [{
      id: uid(), type, message, fromUserId: from, postId: pid,
      createdAt: Date.now(), read: false
    }, ...p]);
  };

  const goProfile = (id: string, fromBlockList = false) => {
    setBlockListNav(fromBlockList);
    setView("profile");
    setProfileId(id);
    setMediaFilter("all");
    setProfileMenu(false);
    setMobileMenu(false);
    setUserDrop(false);
    setSearch("");
  };

  const goHome = () => {
    setView("home");
    setProfileId(null);
    setSearch("");
    setMobileMenu(false);
  };

  const markRead = (id: string) => {
    if (id) setReadTs((p) => ({ ...p, [id]: Date.now() }));
  };

  // ── Auth ──
  const handleSignIn = () => {
    setLoginErr("");
    const user = users.find((x) => x.username.toLowerCase() === loginUser.toLowerCase().trim());
    if (!user) { setLoginErr(t("accountNotFound")); return; }
    if (user.password !== loginPw) { setLoginErr(t("incorrectPassword")); return; }
    if (isBanned(user)) { setLoginErr(`${t("accountBanned")} ${timeLeft(user.bannedUntil)}`); return; }
    setSession({ userId: user.id });
    setLoginUser(""); setLoginPw("");
    flash(`${t("welcomeBack")}, ${user.name}`);
  };

  const handleSignUp = () => {
    setLoginErr("");
    if (!signName.trim() || !signUser.trim()) { setLoginErr(t("nameUsernameRequired")); return; }
    if (signPw.length < 6) { setLoginErr(t("passwordMin6")); return; }
    if (signPw !== signConfirm) { setLoginErr(t("passwordsDontMatch")); return; }
    if (!termsAgreed) { setLoginErr("You must agree to the Terms & Conditions before creating an account."); return; }
    const id = signUser.toLowerCase().trim().replace(/\s+/g, "");
    if (users.some((u) => u.id === id)) { setLoginErr(t("usernameTaken")); return; }
    const nu = createUser(id, signName.trim(), signPw, { joinedAt: Date.now() });
    setUsers((p) => [...p, nu]);
    setSession({ userId: id });
    setSignName(""); setSignUser(""); setSignPw(""); setSignConfirm(""); setTermsAgreed(false);
    flash(t("welcome"));
  };

  const handleSignOut = () => {
    setSession(null);
    setView("home");
    setUserDrop(false);
    setMobileMenu(false);
    flash(t("signedOut"));
  };

  // ── warĒ Radio ──
  const RADIO_HOST_IDS = ["bonsa", "juan"];
  const canHostRadio = !!me && RADIO_HOST_IDS.includes(me.id);
  const radioHosts = users.filter((u) => RADIO_HOST_IDS.includes(u.id));
  const activeRadioHosts = users.filter((u) => radioState.activeHostIds?.includes(u.id));
  const isOnRadio = !!me && radioState.activeHostIds?.includes(me.id);

  const connectRadioMic = async () => {
    if (!me || !canHostRadio) { flash("Only Bonsa and Juan can host warĒ Radio."); return false; }
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        radioStreamRef.current = stream;
        setMicActive(true);
      }
      return true;
    } catch {
      flash("Microphone permission is needed to join the live feed.");
      return false;
    }
  };

  const startRadio = async () => {
    if (!me || !canHostRadio) { flash("Only Bonsa and Juan can start warĒ Radio."); return; }
    const ok = await connectRadioMic();
    if (!ok) return;
    setRadioState({
      live: true,
      hostIds: RADIO_HOST_IDS,
      activeHostIds: [me.id],
      title: radioTitle.trim() || "warĒ Radio Live",
      nowPlaying: nowPlaying.trim(),
      startedAt: Date.now(),
    });
    flash("warĒ Radio is live — waiting for the other host to join.");
  };

  const joinRadio = async () => {
    if (!me || !canHostRadio || !radioState.live) return;
    const ok = await connectRadioMic();
    if (!ok) return;
    setRadioState((prev) => ({
      ...prev,
      hostIds: RADIO_HOST_IDS,
      activeHostIds: Array.from(new Set([...(prev.activeHostIds ?? []), me.id])),
    }));
    flash("You joined the shared warĒ Radio stream.");
  };

  const leaveRadio = () => {
    if (!me) return;
    radioStreamRef.current?.getTracks().forEach((track) => track.stop());
    radioStreamRef.current = null;
    setMicActive(false);
    setRadioState((prev) => ({ ...prev, activeHostIds: (prev.activeHostIds ?? []).filter((id) => id !== me.id) }));
    flash("You left the radio stream.");
  };

  const stopRadio = () => {
    radioStreamRef.current?.getTracks().forEach((track) => track.stop());
    radioStreamRef.current = null;
    setMicActive(false);
    setRadioState({ live: false, hostIds: [] as string[], activeHostIds: [] as string[], title: "warĒ Radio", nowPlaying: "", startedAt: 0 });
    flash("warĒ Radio stopped");
  };

  // ── Password ──
  const doChangePw = () => {
    if (!me) return;
    setPwErr("");
    if (curPw !== me.password) { setPwErr(t("currentPwIncorrect")); return; }
    if (newPw.length < 6) { setPwErr(t("atLeast6")); return; }
    if (newPw === curPw) { setPwErr(t("mustBeDifferent")); return; }
    if (newPw !== confirmPw) { setPwErr(t("passwordsDontMatch")); return; }
    setUsers((p) => p.map((u) => (u.id === me.id ? { ...u, password: newPw } : u)));
    setCurPw(""); setNewPw(""); setConfirmPw(""); setPwErr("");
    setShowCurPw(false); setShowNewPw(false);
    flash(t("passwordUpdated"));
  };

  // ── Follow ──
  const toggleFollow = (tid: string) => {
    if (!me) return;
    const isFollowing = me.following.includes(tid);
    setUsers((p) => p.map((u) => {
      if (u.id !== me.id) return u;
      const nf = isFollowing ? u.following.filter((x) => x !== tid) : [...u.following, tid];
      const nt = { ...u.followTimestamps };
      if (isFollowing) delete nt[tid]; else nt[tid] = Date.now();
      return { ...u, following: nf, followTimestamps: nt };
    }));
    const target = users.find((u) => u.id === tid);
    if (isFollowing) {
      if (target) flash(`${t("unfollowed")} ${target.name}`);
    } else if (target) {
      notify(tid, "follow", `${me.name} started following you`, me.id);
      flash(`${t("following")} ${target.name}`);
    }
  };

  const getFollowers = (id: string) => users.filter((u) => u.following.includes(id));
  const getFollowing = (id: string) => {
    const u = users.find((x) => x.id === id);
    return u ? users.filter((x) => u.following.includes(x.id)) : [];
  };
  const followerCount = (id: string) => users.filter((u) => u.following.includes(id)).length;

  // ── Posts ──
  const toggleLike = (pid: string) => {
    if (!me) { flash(t("signInToLike")); return; }
    setPosts((p) => p.map((x) => {
      if (x.id !== pid) return x;
      const on = x.likedBy.includes(me.id);
      if (!on) notify(x.authorId, "like", `${me.name} liked "${x.title}"`, me.id, x.id);
      const lt = { ...x.likeTimestamps };
      if (on) delete lt[me.id]; else lt[me.id] = Date.now();
      return {
        ...x,
        likes: on ? x.likes - 1 : x.likes + 1,
        likedBy: on ? x.likedBy.filter((i) => i !== me.id) : [...x.likedBy, me.id],
        likeTimestamps: lt,
      };
    }));
  };

  const addComment = (pid: string, txt: string) => {
    if (!me || !txt.trim()) return;
    const post = posts.find((p) => p.id === pid);
    if (post) notify(post.authorId, "comment", `${me.name} commented on "${post.title}"`, me.id, post.id);
    setPosts((p) => p.map((x) =>
      x.id === pid
        ? { ...x, comments: [...x.comments, { id: uid(), authorId: me.id, authorName: me.name, text: txt.trim(), createdAt: Date.now() }] }
        : x
    ));
    setCommentText("");
  };

  const askDel = (id: string, title: string) => setDelConfirm({ id, title });

  const doDel = () => {
    if (!delConfirm) return;
    setPosts((p) => p.filter((x) => x.id !== delConfirm.id));
    if (openPostId === delConfirm.id) setOpenPostId(null);
    setDelConfirm(null);
    flash(t("postDeleted"));
  };

  const archivePost = () => {
    if (!delConfirm) return;
    const post = posts.find((p) => p.id === delConfirm.id);
    if (!post) return;
    setVaultPosts((p) => [post, ...p]);
    setPosts((p) => p.filter((x) => x.id !== delConfirm.id));
    if (openPostId === delConfirm.id) setOpenPostId(null);
    setDelConfirm(null);
    flash(t("postArchived"));
  };

  const restoreFromVault = (id: string) => {
    const post = vaultPosts.find((p) => p.id === id);
    if (!post) return;
    setPosts((p) => [post, ...p]);
    setVaultPosts((p) => p.filter((x) => x.id !== id));
    flash(t("postRestored"));
  };

  const deleteFromVault = (id: string) => {
    setVaultPosts((p) => p.filter((x) => x.id !== id));
    flash(t("postDeleted"));
  };

  const publish = () => {
    if (!me) { flash(t("signInToPost")); return; }
    if (isBanned(me)) { flash(t("bannedAccount")); return; }
    if (isRestricted(me)) { flash(`${t("restrictedFromPosting")} ${timeLeft(me.restrictedUntil)}`); return; }
    if (!draft.title.trim()) { flash(t("addTitle")); return; }
    if (draft.mediaType === "text") {
      const wordCount = draft.content.trim().split(/\s+/).filter(Boolean).length;
      if (wordCount < 150) { flash(t("writingMinWords")); return; }
    }
    if (draft.mediaType === "video") {
      if (!draft.file) { flash(t("attachVideo")); return; }
      if ((draft.durSec ?? 0) < 120) { flash(t("videoMinLength")); return; }
    }
    setPosts((p) => [{
      id: uid(), authorId: me.id, authorName: me.name, authorAvatar: me.avatar,
      username: me.username, title: draft.title.trim(), content: draft.content.trim(),
      mediaType: draft.mediaType, mediaUrl: draft.file ? URL.createObjectURL(draft.file) : undefined,
      mediaDuration: draft.durSec ?? undefined,
      tags: draft.tags.split(",").map((x) => x.trim()).filter(Boolean),
      createdAt: Date.now(), likes: 0, likedBy: [], likeTimestamps: {}, comments: [],
    }, ...p]);
    setDraft({ title: "", content: "", mediaType: "text", file: null, durSec: null, tags: "" });
    setView("home");
    flash(t("published"));
  };

  // ── View & Engagement ──
  const trackView = useCallback((pid: string) => {
    if (!me) return;
    const post = posts.find((p) => p.id === pid);
    if (!post || post.authorId === me.id) return;
    setPostViews((p) => [...p, { postId: pid, at: Date.now() }]);
  }, [me, posts, setPostViews]);

  const trackEngagement = useCallback((pid: string, seconds: number) => {
    if (!me || seconds < 1) return;
    const post = posts.find((p) => p.id === pid);
    if (!post || post.authorId === me.id) return;
    setEngData((p) => [...p, { postId: pid, seconds, at: Date.now() }]);
  }, [me, posts, setEngData]);

  const openPost = (pid: string) => {
    setOpenPostId(pid);
    setCommentText("");
    postOpenTime.current = Date.now();
    postOpenIdRef.current = pid;
    trackView(pid);
  };

  const closePost = useCallback(() => {
    if (postOpenIdRef.current && postOpenTime.current > 0) {
      const s = Math.round((Date.now() - postOpenTime.current) / 1000);
      if (s >= 1) trackEngagement(postOpenIdRef.current, s);
    }
    postOpenTime.current = 0;
    postOpenIdRef.current = null;
    setOpenPostId(null);
  }, [trackEngagement]);

  // ── Messages ──
  const sendMsg = (to: string, text: string, postId?: string) => {
    if (!me || !text.trim()) return;
    setMessages((p) => [...p, { id: uid(), senderId: me.id, receiverId: to, text: text.trim(), postId, createdAt: Date.now() }]);
  };

  const openConvo = (id: string) => {
    setActiveConvo(id);
    setShowMsgs(true);
    markRead(id);
  };

  const convoMsgs = useMemo(() => {
    if (!me || !activeConvo) return [];
    return messages
      .filter((m) => (m.senderId === me.id && m.receiverId === activeConvo) || (m.senderId === activeConvo && m.receiverId === me.id))
      .sort((a, b) => a.createdAt - b.createdAt);
  }, [messages, me, activeConvo]);

  useEffect(() => {
    msgsEnd.current?.scrollIntoView({ behavior: "smooth" });
  }, [convoMsgs.length]);

  const shareToUser = (userId: string, post: Post) => {
    if (!me) return;
    sendMsg(userId, `📌 ${post.title}\n${post.content.slice(0, 80)}${post.content.length > 80 ? "..." : ""}`, post.id);
    const target = users.find((u) => u.id === userId);
    if (target) flash(`${t("sharedWith")} ${target.name}`);
    setShareData(null);
  };

  // ── Profile ──
  const openEdit = (u: UserAccount) => {
    setEditName(u.name);
    setEditBio(u.bio);
    setEditAvatar(u.avatar);
    setEditCover(u.coverImage);
    setEditCountry(u.country);
    setEditingProfile(true);
  };

  const saveProfile = () => {
    if (!me) return;
    const n = editName.trim() || me.name;
    const isDefaultAvatar = editAvatar.startsWith("data:image/svg+xml");
    const a = isDefaultAvatar ? generateAvatar(n) : (editAvatar || me.avatar);
    setUsers((p) => p.map((u) =>
      u.id === me.id ? { ...u, name: n, bio: editBio.trim(), avatar: a, coverImage: editCover, country: editCountry.trim() } : u
    ));
    setPosts((p) => p.map((x) =>
      x.authorId === me.id ? { ...x, authorName: n, authorAvatar: a } : x
    ));
    setEditingProfile(false);
    flash(t("profileUpdated"));
  };

  // ── Bookmarks, Block & Report ──
  const toggleBookmark = (pid: string) => {
    const on = bookmarks.includes(pid);
    setBookmarks(on ? bookmarks.filter((x) => x !== pid) : [...bookmarks, pid]);
    flash(on ? t("removedFromSaved") : t("postSaved"));
  };

  const toggleBlock = (id: string) => {
    const target = users.find((u) => u.id === id);
    if (target && (target.isDev || target.isAdmin)) {
      flash(t("cannotBlockStaff"));
      setProfileMenu(false);
      return;
    }
    const on = blockedUsers.includes(id);
    setBlockedUsers(on ? blockedUsers.filter((x) => x !== id) : [...blockedUsers, id]);
    flash(on ? `${t("userUnblocked")}: ${target?.name}` : `${t("userBlocked")}: ${target?.name}`);
    setProfileMenu(false);
  };

  const submitReport = () => {
    if (!reportReason || !me || !profileId) return;
    const target = users.find((u) => u.id === profileId);
    if (!target) return;
    const msg = `⚠️ ${me.name} reported ${target.name}: ${t(reportReason)}${reportText ? ` — "${reportText}"` : ""}`;
    users.filter((u) => u.isDev).forEach((dev) => notify(dev.id, "report", msg, me.id));
    setShowReport(false);
    setReportReason("");
    setReportText("");
    flash(t("reportSubmitted"));
  };

  // ── Admin ──
  const doAdmin = () => {
    if (!me || !profileId || adminDur === null) { flash(t("selectDuration")); return; }
    const target = users.find((u) => u.id === profileId);
    if (!target || target.isDev) { flash(t("cannotActOnDevs")); return; }
    const until = adminDur === -1 ? -1 : Date.now() + adminDur;
    const durEntry = DURATIONS.find((d) => d.ms === adminDur);
    const label = adminDur === -1 ? t("permanently") : (durEntry ? t(durEntry.key) : "");
    if (adminType === "ban") {
      setUsers((p) => p.map((u) => (u.id === profileId ? { ...u, bannedUntil: until } : u)));
      notify(profileId, "ban", `You have been banned ${label}`, me.id);
      flash(`${t("ban")} ${target.name} ${label}`);
    } else {
      setUsers((p) => p.map((u) => (u.id === profileId ? { ...u, restrictedUntil: until } : u)));
      notify(profileId, "restrict", `You have been restricted from posting ${label}`, me.id);
      flash(`${t("restrict")} ${target.name} ${label}`);
    }
    setAdminModal(false);
    setAdminDur(null);
    setProfileMenu(false);
  };

  const toggleAdmin = (tid: string) => {
    if (!me?.isDev) return;
    const target = users.find((u) => u.id === tid);
    if (!target || target.isDev) return;
    const grant = !target.isAdmin;
    setUsers((p) => p.map((u) => (u.id === tid ? { ...u, isAdmin: grant } : u)));
    notify(tid, "admin", grant ? "You have been granted admin privileges" : "Your admin privileges have been revoked", me.id);
    flash(grant ? `${t("grantAdmin")} → ${target.name}` : `${t("revokeAdmin")} → ${target.name}`);
    setProfileMenu(false);
  };

  // ── Derived data ──
  const pu = useMemo(() => (profileId ? users.find((u) => u.id === profileId) ?? null : null), [profileId, users]);
  const hasBg = view === "profile" && !!pu?.coverImage;
  const unreadNotifs = useMemo(() => notifications.filter((n) => !n.read && n.fromUserId !== me?.id).length, [notifications, me]);
  const likedPosts = useMemo(() => (me ? posts.filter((p) => p.likedBy.includes(me.id)) : []), [posts, me]);

  const feedPosts = useMemo(() => {
    let list = [...posts].sort((a, b) => b.createdAt - a.createdAt);
    if (view === "profile" && profileId) list = list.filter((p) => p.authorId === profileId);
    if (view === "profile" && mediaFilter !== "all") list = list.filter((p) => p.mediaType === mediaFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((p) =>
        p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q) ||
        p.tags.join(" ").toLowerCase().includes(q) || p.authorName.toLowerCase().includes(q)
      );
    }
    if (view === "home") list = list.filter((p) => !blockedUsers.includes(p.authorId));
    return list;
  }, [posts, profileId, search, view, mediaFilter, blockedUsers]);

  // ── Trending Posts ──
  const trendingPosts = useMemo(() => {
    if (view !== "home" || search.trim()) return [];
    return [...posts].filter((p) => !blockedUsers.includes(p.authorId)).sort((a, b) => b.likes - a.likes).slice(0, 6);
  }, [posts, blockedUsers, view, search]);

  const discoverPosts = useMemo(() => {
    if (view !== "home" || search.trim()) return feedPosts;
    const trendingIds = new Set(trendingPosts.map((p) => p.id));
    const remaining = feedPosts.filter((p) => !trendingIds.has(p.id));
    const shuffled = [...remaining];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }, [feedPosts, trendingPosts, view, search]);

  const hiddenGemPosts = useMemo(() => {
    return feedPosts
      .filter((p) => !blockedUsers.includes(p.authorId))
      .filter((p) => p.likes <= 2 || p.comments.length <= 1)
      .sort((a, b) => (a.likes + a.comments.length) - (b.likes + b.comments.length) || b.createdAt - a.createdAt)
      .slice(0, 12);
  }, [feedPosts, blockedUsers]);

  const openHiddenGem = () => {
    const pool = hiddenGemPosts.length ? hiddenGemPosts : feedPosts.filter((p) => !blockedUsers.includes(p.authorId));
    if (!pool.length) { flash(t("noPostsYet")); return; }
    openPost(pool[Math.floor(Math.random() * pool.length)].id);
  };

  const conversations = useMemo<Conversation[]>(() => {
    if (!me) return [];
    const ids = new Set<string>();
    messages.forEach((m) => {
      if (m.senderId === me.id) ids.add(m.receiverId);
      if (m.receiverId === me.id) ids.add(m.senderId);
    });
    return Array.from(ids).map((id) => {
      const u = users.find((x) => x.id === id);
      if (!u) return null;
      const cm = messages.filter((m) =>
        (m.senderId === me.id && m.receiverId === id) || (m.senderId === id && m.receiverId === me.id)
      ).sort((a, b) => a.createdAt - b.createdAt);
      const last = cm[cm.length - 1];
      const unread = cm.filter((m) => m.receiverId === me.id && m.createdAt > (readTs[id] || 0)).length;
      return { userId: id, userName: u.name, userAvatar: u.avatar, lastMessage: last?.text ?? "", lastMessageAt: last?.createdAt ?? 0, unread };
    }).filter(Boolean).sort((a, b) => b!.lastMessageAt - a!.lastMessageAt) as Conversation[];
  }, [messages, me, users, readTs]);

  const hasUnreadMsgs = conversations.some((c) => c.unread > 0);

  // ── File handling ──
  const onFile = (f: File) => {
    if (f.type.startsWith("video/")) {
      setDraft((d) => ({ ...d, mediaType: "video" as MediaType, file: f, durSec: null }));
      const url = URL.createObjectURL(f);
      const v = document.createElement("video");
      v.preload = "metadata";
      v.src = url;
      v.onloadedmetadata = () => {
        setDraft((d) => ({ ...d, durSec: Math.floor(v.duration || 0) }));
        URL.revokeObjectURL(url);
      };
    } else if (f.type.startsWith("image/")) {
      setDraft((d) => ({ ...d, mediaType: "image" as MediaType, file: f, durSec: null }));
    } else if (f.type.startsWith("audio/")) {
      setDraft((d) => ({ ...d, mediaType: "audio" as MediaType, file: f, durSec: null }));
    } else {
      flash(t("unsupportedFile"));
    }
  };

  // ════════════════════════════════════════════════════════
  // LOGIN SCREEN
  // ════════════════════════════════════════════════════════
  if (!me) return (
    <div className="min-h-screen bg-[#f8f7f3] flex items-center justify-center p-4">
      <div className="w-full max-w-[360px]">
        <div className="text-center mb-8">
          <h1 className="text-[48px] font-semibold tracking-tight text-zinc-900">warĒ</h1>
          <p className="text-[13px] text-zinc-400 mt-1">{t("itIsEverything")}</p>
        </div>
        <div className="rounded-2xl border border-black/8 bg-white/70 p-6">
          <div className="flex gap-1 p-1 bg-zinc-100 rounded-full mb-5">
            <button onClick={() => { setLoginMode("signin"); setLoginErr(""); }} className={`flex-1 py-2 text-[12px] rounded-full transition-colors ${loginMode === "signin" ? "bg-zinc-900 text-white" : "text-zinc-500"}`}>{t("signIn")}</button>
            <button onClick={() => { setLoginMode("signup"); setLoginErr(""); }} className={`flex-1 py-2 text-[12px] rounded-full transition-colors ${loginMode === "signup" ? "bg-zinc-900 text-white" : "text-zinc-500"}`}>{t("createAccount")}</button>
          </div>
          {loginErr && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-100"><p className="text-[11px] text-red-600">{loginErr}</p></div>}
          {loginMode === "signin" ? (
            <div className="space-y-3">
              <input value={loginUser} onChange={(e) => setLoginUser(e.target.value)} placeholder={t("username")} className="w-full border border-zinc-200 rounded-xl px-4 py-3 text-[13px] outline-none focus:border-zinc-900 transition-colors placeholder:text-zinc-300" />
              <div className="relative">
                <input type={showLoginPw ? "text" : "password"} value={loginPw} onChange={(e) => setLoginPw(e.target.value)} placeholder={t("password")} onKeyDown={(e) => e.key === "Enter" && handleSignIn()} className="w-full border border-zinc-200 rounded-xl px-4 py-3 pr-14 text-[13px] outline-none focus:border-zinc-900 transition-colors placeholder:text-zinc-300" />
                <button onClick={() => setShowLoginPw(!showLoginPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-zinc-400 uppercase tracking-wider">{showLoginPw ? t("hide") : t("show")}</button>
              </div>
              <button onClick={handleSignIn} className="w-full py-3 rounded-full bg-zinc-900 text-white text-[13px] font-semibold hover:bg-zinc-700 transition-colors">{t("signIn")}</button>
            </div>
          ) : (
            <div className="space-y-3">
              <input value={signName} onChange={(e) => setSignName(e.target.value)} placeholder={t("yourName")} className="w-full border border-zinc-200 rounded-xl px-4 py-3 text-[13px] outline-none focus:border-zinc-900 transition-colors placeholder:text-zinc-300" />
              <input value={signUser} onChange={(e) => setSignUser(e.target.value)} placeholder={t("username")} className="w-full border border-zinc-200 rounded-xl px-4 py-3 text-[13px] outline-none focus:border-zinc-900 transition-colors placeholder:text-zinc-300" />
              <div className="relative">
                <input type={showLoginPw ? "text" : "password"} value={signPw} onChange={(e) => setSignPw(e.target.value)} placeholder={t("passwordMin")} className="w-full border border-zinc-200 rounded-xl px-4 py-3 pr-14 text-[13px] outline-none focus:border-zinc-900 transition-colors placeholder:text-zinc-300" />
                <button onClick={() => setShowLoginPw(!showLoginPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-zinc-400 uppercase tracking-wider">{showLoginPw ? t("hide") : t("show")}</button>
              </div>
              <input type={showLoginPw ? "text" : "password"} value={signConfirm} onChange={(e) => setSignConfirm(e.target.value)} placeholder={t("confirmPassword")} onKeyDown={(e) => e.key === "Enter" && handleSignUp()} className="w-full border border-zinc-200 rounded-xl px-4 py-3 text-[13px] outline-none focus:border-zinc-900 transition-colors placeholder:text-zinc-300" />
              <label className="flex items-start gap-2 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 text-[11px] leading-relaxed text-zinc-500">
                <input type="checkbox" checked={termsAgreed} onChange={(e) => setTermsAgreed(e.target.checked)} className="mt-0.5 accent-zinc-900" />
                <span>
                  I agree to warĒ&apos;s {" "}
                  <button type="button" onClick={() => setShowTerms(true)} className="font-semibold text-zinc-900 underline underline-offset-2">Terms & Conditions</button>
                  {" "}and understand this site stores demo account data in this browser.
                </span>
              </label>
              <button onClick={handleSignUp} disabled={!termsAgreed} className={`w-full py-3 rounded-full text-[13px] font-semibold transition-colors ${termsAgreed ? "bg-zinc-900 text-white hover:bg-zinc-700" : "bg-zinc-200 text-zinc-400 cursor-not-allowed"}`}>{t("createAccount")}</button>
            </div>
          )}
        </div>
        {showTerms && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowTerms(false)}>
            <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-[18px] font-semibold text-zinc-900">Terms & Conditions</h2>
                  <p className="text-[11px] text-zinc-400 mt-1">Last updated: June 18, 2026</p>
                </div>
                <button onClick={() => setShowTerms(false)} className="size-8 rounded-full hover:bg-zinc-100 flex items-center justify-center"><X className="size-4 text-zinc-500" /></button>
              </div>
              <div className="space-y-4 text-[12px] leading-relaxed text-zinc-600">
                <p><strong className="text-zinc-900">Important:</strong> These starter terms are provided as a practical template for your demo website and are not legal advice. Before launching publicly, have a qualified attorney review them for your business, location, and users.</p>
                <section><h3 className="font-semibold text-zinc-900 mb-1">1. Acceptance of Terms</h3><p>By creating an account or using warĒ, you agree to follow these Terms & Conditions, our community rules, and any policies posted in the app. If you do not agree, do not create an account or use the service.</p></section>
                <section><h3 className="font-semibold text-zinc-900 mb-1">2. Eligibility</h3><p>You must be old enough to legally use online services in your location. Users under 13 are not allowed to create accounts. If you are under the age of majority, you should have permission from a parent or guardian.</p></section>
                <section><h3 className="font-semibold text-zinc-900 mb-1">3. Accounts and Security</h3><p>You are responsible for the information you provide, your username, password, and activity on your account. Do not impersonate others, create misleading accounts, or access another person&apos;s account without permission.</p></section>
                <section><h3 className="font-semibold text-zinc-900 mb-1">4. User Content</h3><p>You own the content you post, but you give warĒ permission to display, store, reproduce, and share that content as needed to operate the service. You are responsible for making sure you have the rights to anything you upload.</p></section>
                <section><h3 className="font-semibold text-zinc-900 mb-1">5. Prohibited Content and Conduct</h3><p>Do not post illegal content, threats, harassment, hate speech, spam, scams, private information without consent, sexually exploitative content, or content that violates someone else&apos;s rights. Do not attempt to break, overload, scrape, reverse engineer, or abuse the service.</p></section>
                <section><h3 className="font-semibold text-zinc-900 mb-1">6. Moderation</h3><p>warĒ may remove content, restrict accounts, ban users, or take other actions when content or behavior appears to violate these Terms, harm other users, or create legal or safety risk.</p></section>
                <section><h3 className="font-semibold text-zinc-900 mb-1">7. Privacy</h3><p>This demo version stores account and post data in your browser&apos;s local storage. A production version should use a full Privacy Policy explaining what data is collected, how it is used, retention, security, cookies, and user rights.</p></section>
                <section><h3 className="font-semibold text-zinc-900 mb-1">8. No Guarantees</h3><p>The service is provided “as is” and “as available.” warĒ does not guarantee uninterrupted access, error-free operation, data preservation, or that all content will be accurate or safe.</p></section>
                <section><h3 className="font-semibold text-zinc-900 mb-1">9. Limitation of Liability</h3><p>To the fullest extent allowed by law, warĒ and its operators are not liable for indirect, incidental, special, consequential, or punitive damages related to your use of the service.</p></section>
                <section><h3 className="font-semibold text-zinc-900 mb-1">10. Changes to Terms</h3><p>warĒ may update these Terms from time to time. Continued use of the service after updates means you accept the updated Terms.</p></section>
                <section><h3 className="font-semibold text-zinc-900 mb-1">11. Contact</h3><p>For questions, reports, or legal requests, contact the site owner through the official contact method provided on the published website.</p></section>
              </div>
              <div className="sticky bottom-0 bg-white pt-4 mt-4 flex gap-2">
                <button onClick={() => setShowTerms(false)} className="flex-1 py-3 rounded-full border border-zinc-200 text-[12px] font-semibold text-zinc-600 hover:bg-zinc-50">Close</button>
                <button onClick={() => { setTermsAgreed(true); setShowTerms(false); }} className="flex-1 py-3 rounded-full bg-zinc-900 text-white text-[12px] font-semibold hover:bg-zinc-700">I Agree</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // ════════════════════════════════════════════════════════
  // MAIN LAYOUT
  // ════════════════════════════════════════════════════════
  const isOwn = profileId === me.id;
  const connections = users.filter((u) => u.id !== me.id && (me.following.includes(u.id) || u.following.includes(me.id)));

  return (
    <div className={`min-h-screen ${hasBg ? "" : "bg-[#f8f7f3]"}`}>
      {hasBg && (
        <>
          <div className="fixed inset-0 z-0 bg-cover bg-center" style={{ backgroundImage: `url(${pu!.coverImage})` }} />
          <div className="fixed inset-0 z-0 bg-black/20" />
        </>
      )}

      {/* HEADER */}
      <header className={`sticky top-0 z-40 ${hasBg ? "bg-black/20" : "bg-[#f8f7f3]"}`}>
        <div className="mx-auto max-w-[1400px] px-6 py-4">
          <div className="flex items-center justify-between">
            <button onClick={goHome} className="shrink-0 inline-flex items-center justify-center rounded-xl p-1 hover:bg-black/5 transition-colors" aria-label="Go home">
              <img
                src={WARE_E_LOGO_DATA_URI}
                alt="warĒ home"
                className={`h-16 w-auto max-w-[72px] object-contain ${hasBg ? "invert" : ""}`}
              />
            </button>

            <div className="hidden md:flex items-center gap-4">
              <div className="relative">
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("search")} className={`w-[220px] bg-transparent border-b px-1 py-1 text-[13px] outline-none transition-colors ${hasBg ? "border-white/30 text-white placeholder:text-white/40 focus:border-white" : "border-zinc-300 placeholder:text-zinc-300 focus:border-zinc-900"}`} />
                <Search className={`absolute right-0 top-1/2 -translate-y-1/2 size-3.5 ${hasBg ? "text-white/40" : "text-zinc-300"}`} />
                <SearchDropdown query={search} users={users} posts={posts} t={t} onProfile={goProfile} onPost={openPost} onClear={() => setSearch("")} />
              </div>
              <button onClick={() => setShowRadio(true)} className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-[12px] font-semibold transition-colors ${hasBg ? "bg-white/15 text-white hover:bg-white/25" : "bg-zinc-900 text-white hover:bg-zinc-700"}`}>
                <Radio className="size-4" /> warĒ Radio
                {radioState.live && <span className="absolute -top-1 -right-1 size-3 rounded-full bg-red-500 ring-2 ring-white" />}
              </button>
              <button onClick={openHiddenGem} className={`group relative text-[12px] font-semibold tracking-wide ${hasBg ? "text-white/60 hover:text-white" : "text-zinc-400 hover:text-zinc-700"}`}>
                {t("hiddenGems")}<span className={`absolute -bottom-0.5 left-0 h-[1px] w-0 transition-all duration-300 group-hover:w-full ${hasBg ? "bg-white" : "bg-zinc-900"}`} />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2">
                <button onClick={() => goProfile(me.id)} className="size-9 rounded-full bg-zinc-900 hover:bg-zinc-700 flex items-center justify-center transition-colors" title={t("profile")}><User className="size-4 text-white" /></button>
                <button onClick={() => { setShowActivity(true); setActivityTab("notifs"); }} className="relative size-9 rounded-full bg-zinc-900 hover:bg-zinc-700 flex items-center justify-center transition-colors" title={t("activity")}>
                  <Bell className="size-4 text-white" />{unreadNotifs > 0 && <span className="absolute -top-0.5 -right-0.5 size-4 rounded-full bg-red-500 text-white text-[8px] flex items-center justify-center">{unreadNotifs > 9 ? "9+" : unreadNotifs}</span>}
                </button>
                <button onClick={() => setShowAnalytics(true)} className="size-9 rounded-full bg-zinc-900 hover:bg-zinc-700 flex items-center justify-center transition-colors" title={t("analytics")}><BarChart3 className="size-4 text-white" /></button>
                <button onClick={() => setShowVault(true)} className="relative size-9 rounded-full bg-zinc-900 hover:bg-zinc-700 flex items-center justify-center transition-colors" title={t("vault")}>
                  <Archive className="size-4 text-white" />{vaultPosts.length > 0 && <span className="absolute -top-0.5 -right-0.5 size-4 rounded-full bg-amber-500 text-white text-[8px] flex items-center justify-center">{vaultPosts.length}</span>}
                </button>
                <button onClick={() => { setShowMsgs(true); setActiveConvo(null); }} className="relative size-9 rounded-full bg-zinc-900 hover:bg-zinc-700 flex items-center justify-center transition-colors" title={t("messages")}>
                  <MessageCircle className="size-4 text-white" />{hasUnreadMsgs && <span className="absolute -top-0.5 -right-0.5 size-3 rounded-full bg-red-500" />}
                </button>
              </div>

              <div className="relative hidden md:block">
                <button onClick={() => setUserDrop((s) => !s)} className="size-9 rounded-full overflow-hidden border-2 border-zinc-200 hover:border-zinc-400 transition-colors"><img src={me.avatar} alt="" className="size-full object-cover" /></button>
                <AnimatePresence>
                  {userDrop && (
                    <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} className="absolute right-0 mt-2 w-48 bg-white rounded-xl border border-black/8 shadow-lg overflow-hidden z-50">
                      <button onClick={() => { goProfile(me.id); setUserDrop(false); }} className="w-full px-4 py-2.5 text-left text-[12px] hover:bg-zinc-50 flex items-center gap-2 transition-colors"><User className="size-3.5" /> {t("myProfile")}</button>
                      <button onClick={() => { setShowVault(true); setUserDrop(false); }} className="w-full px-4 py-2.5 text-left text-[12px] hover:bg-zinc-50 flex items-center gap-2 transition-colors"><Archive className="size-3.5" /> {t("vault")}</button>
                      <button onClick={() => { setShowSettings(true); setSettingsTab("appearance"); setUserDrop(false); }} className="w-full px-4 py-2.5 text-left text-[12px] hover:bg-zinc-50 flex items-center gap-2 transition-colors"><Settings className="size-3.5" /> {t("settings")}</button>
                      <button onClick={handleSignOut} className="w-full px-4 py-2.5 text-left text-[12px] text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"><X className="size-3.5" /> {t("signOut")}</button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button onClick={() => setMobileMenu(true)} className="md:hidden size-9 rounded-full bg-zinc-900 flex items-center justify-center"><Menu className="size-4 text-white" /></button>
            </div>
          </div>
        </div>
      </header>

      {/* MOBILE MENU */}
      <AnimatePresence>
        {mobileMenu && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/40 md:hidden" onClick={() => setMobileMenu(false)}>
            <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 30, stiffness: 300 }} className="absolute right-0 top-0 h-full w-[260px] bg-[#f8f7f3] p-6" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setMobileMenu(false)} className="absolute right-4 top-4"><X className="size-5" /></button>
              <div className="mt-12 space-y-4">
                <button onClick={() => { setShowRadio(true); setMobileMenu(false); }} className="flex items-center gap-2 text-[18px] font-semibold"><Radio className="size-5" /> warĒ Radio {radioState.live && <span className="size-2 rounded-full bg-red-500" />}</button>
                <div className="pt-3 border-t border-zinc-200 relative">
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("searchDots")} className="w-full border-b border-zinc-300 px-1 py-2 text-[13px] outline-none bg-transparent" />
                  <SearchDropdown query={search} users={users} posts={posts} t={t} onProfile={(id) => { goProfile(id); setMobileMenu(false); }} onPost={(id) => { openPost(id); setMobileMenu(false); }} onClear={() => setSearch("")} />
                </div>
                <div className="pt-3 border-t border-zinc-200 space-y-3">
                  <button onClick={() => goProfile(me.id)} className="flex items-center gap-2 text-[13px]"><User className="size-4" /> {t("myProfile")}</button>
                  <button onClick={() => { setShowVault(true); setMobileMenu(false); }} className="flex items-center gap-2 text-[13px]"><Archive className="size-4" /> {t("vault")}</button>
                  <button onClick={() => { setShowSettings(true); setSettingsTab("appearance"); setMobileMenu(false); }} className="flex items-center gap-2 text-[13px]"><Settings className="size-4" /> {t("settings")}</button>
                  <button onClick={() => { setShowMsgs(true); setMobileMenu(false); }} className="flex items-center gap-2 text-[13px]"><MessageCircle className="size-4" /> {t("messages")}</button>
                </div>
                <button onClick={handleSignOut} className="pt-3 border-t border-zinc-200 w-full text-left text-red-600 text-[13px]">{t("signOut")}</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN */}
      <main className="relative z-[1] mx-auto max-w-[1400px] px-6 py-8">
        <AnimatePresence>{toast && <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="fixed top-20 left-1/2 -translate-x-1/2 z-[60] rounded-full bg-zinc-900 px-5 py-2.5 text-white text-[12px] shadow-lg">{toast}</motion.div>}</AnimatePresence>

        {isBanned(me) && <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 flex items-center gap-3"><Ban className="size-5 text-red-500 shrink-0" /><div><p className="text-[13px] font-semibold text-red-700">{t("bannedAccount")} {timeLeft(me.bannedUntil)}</p><p className="text-[11px] text-red-500">{t("bannedDesc")}</p></div></div>}
        {!isBanned(me) && isRestricted(me) && <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center gap-3"><Clock className="size-5 text-amber-500 shrink-0" /><p className="text-[13px] font-semibold text-amber-700">{t("restrictedFromPosting")} {timeLeft(me.restrictedUntil)}</p></div>}

        {/* HOME */}
        {view === "home" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="col-span-1 lg:col-span-9">
              <button onClick={() => setView("creator")} className="w-full mb-6 rounded-2xl border border-black/8 bg-white/70 p-5 text-left hover:bg-white/90 transition-colors">
                <div className="flex items-center gap-3"><img src={me.avatar} alt="" className="size-10 rounded-full object-cover" /><div><p className="text-[13px] font-semibold text-zinc-400">{t("createSomething")}</p><p className="text-[11px] text-zinc-300">{t("shareArt")}</p></div></div>
              </button>

              {search.trim() ? (
                feedPosts.length > 0 ? (
                  <div className="space-y-5">{feedPosts.map((p) => <PostCard key={p.id} post={p} me={me} users={users} bookmarks={bookmarks} t={t} onLike={() => toggleLike(p.id)} onOpen={() => openPost(p.id)} onShare={() => setShareData(p)} onAuthor={() => goProfile(p.authorId)} onDelete={() => askDel(p.id, p.title)} onBookmark={() => toggleBookmark(p.id)} onView={trackView} onEngagement={trackEngagement} />)}</div>
                ) : (
                  <div className="text-center py-20">
                    <Edit3 className="size-8 text-zinc-300 mx-auto mb-3" />
                    <p className="text-[15px] font-semibold text-zinc-400">{t("noResultsFor")} &quot;{search}&quot;</p>
                    <p className="text-[11px] text-zinc-300 mt-1">{t("tryDifferent")}</p>
                  </div>
                )
              ) : posts.filter((p) => !blockedUsers.includes(p.authorId)).length > 0 ? (
                <>
                  {trendingPosts.length > 0 && (
                    <div className="mb-8">
                      <div className="flex items-center gap-2 mb-4">
                        <Flame className="size-5 text-orange-500" />
                        <div>
                          <h2 className="text-[16px] font-semibold">{t("trending")}</h2>
                          <p className="text-[11px] text-zinc-400">{t("trendingDesc")}</p>
                        </div>
                      </div>
                      <div className="space-y-5">
                        {trendingPosts.map((p, i) => (
                          <div key={p.id} className="relative">
                            {i < 3 && <div className="absolute -top-2 -left-2 z-10 size-7 rounded-full bg-orange-500 text-white text-[11px] font-bold flex items-center justify-center shadow-md">#{i + 1}</div>}
                            <PostCard post={p} me={me} users={users} bookmarks={bookmarks} t={t} onLike={() => toggleLike(p.id)} onOpen={() => openPost(p.id)} onShare={() => setShareData(p)} onAuthor={() => goProfile(p.authorId)} onDelete={() => askDel(p.id, p.title)} onBookmark={() => toggleBookmark(p.id)} onView={trackView} onEngagement={trackEngagement} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {discoverPosts.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <Shuffle className="size-5 text-violet-500" />
                        <div>
                          <h2 className="text-[16px] font-semibold">{t("discover")}</h2>
                          <p className="text-[11px] text-zinc-400">{t("discoverDesc")}</p>
                        </div>
                      </div>
                      <div className="space-y-5">
                        {discoverPosts.map((p) => <PostCard key={p.id} post={p} me={me} users={users} bookmarks={bookmarks} t={t} onLike={() => toggleLike(p.id)} onOpen={() => openPost(p.id)} onShare={() => setShareData(p)} onAuthor={() => goProfile(p.authorId)} onDelete={() => askDel(p.id, p.title)} onBookmark={() => toggleBookmark(p.id)} onView={trackView} onEngagement={trackEngagement} />)}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-20">
                  <Edit3 className="size-8 text-zinc-300 mx-auto mb-3" />
                  <p className="text-[15px] font-semibold text-zinc-400">{t("nothingHere")}</p>
                  <p className="text-[11px] text-zinc-300 mt-1">{t("createToStart")}</p>
                  <button onClick={() => setView("creator")} className="mt-4 px-5 py-2 rounded-full bg-zinc-900 text-white text-[12px] hover:bg-zinc-700 transition-colors">{t("createPost")}</button>
                </div>
              )}
            </div>
            <div className="hidden lg:block lg:col-span-3">
              <div className="sticky top-24 rounded-2xl border border-black/8 bg-white/70 p-4">
                <h3 className="text-[14px] font-semibold mb-3">{t("messages")}</h3>
                {conversations.length > 0 ? <div className="space-y-1">{conversations.slice(0, 5).map((c) => (
                  <button key={c.userId} onClick={() => openConvo(c.userId)} className="w-full flex items-center gap-2.5 p-2 rounded-xl hover:bg-zinc-50 transition-colors">
                    <img src={c.userAvatar} alt="" className="size-8 rounded-full object-cover" />
                    <div className="flex-1 text-left min-w-0"><p className="text-[11px] font-semibold truncate">{c.userName}</p><p className="text-[9px] text-zinc-400 truncate">{c.lastMessage}</p></div>
                    {c.unread > 0 && <span className="size-4 rounded-full bg-red-500 text-white text-[8px] flex items-center justify-center">{c.unread}</span>}
                  </button>
                ))}</div> : <p className="text-[11px] text-zinc-400">{t("noMessages")}</p>}
                {(() => {
                  const fresh = connections.filter((u) => !conversations.some((c) => c.userId === u.id));
                  if (!fresh.length && !conversations.length) return <div className="mt-3 pt-3 border-t border-zinc-100"><p className="text-[10px] text-zinc-400 text-center py-3">{t("followPeople")}</p></div>;
                  if (!fresh.length) return null;
                  return <div className="mt-3 pt-3 border-t border-zinc-100"><p className="text-[9px] uppercase tracking-wider text-zinc-300 mb-2">{t("peopleYouFollow")}</p>{fresh.map((u) => <button key={u.id} onClick={() => openConvo(u.id)} className="w-full flex items-center gap-2 p-1.5 rounded-lg hover:bg-zinc-50 transition-colors"><img src={u.avatar} alt="" className="size-6 rounded-full object-cover" /><span className="text-[11px]">{u.name}</span></button>)}</div>;
                })()}
              </div>
            </div>
          </div>
        )}

        {/* PROFILE */}
        {view === "profile" && pu && (() => {
          if (blockedUsers.includes(pu.id) && pu.id !== me.id && !blockListNav) {
            return (
              <div className="max-w-3xl mx-auto">
                <button onClick={goHome} className="flex items-center gap-1.5 text-[12px] text-zinc-400 hover:text-zinc-700 transition-colors mb-4"><ArrowLeft className="size-3.5" /> {t("back")}</button>
                <div className="text-center py-20 rounded-2xl border border-black/8 bg-white/70">
                  <Ban className="size-10 text-zinc-300 mx-auto mb-3" />
                  <p className="text-[15px] font-semibold text-zinc-500">{t("blockedProfile")}</p>
                  <p className="text-[12px] text-zinc-400 mt-1 max-w-xs mx-auto">{t("blockedProfileDesc")}</p>
                  <button onClick={() => { setShowSettings(true); setSettingsTab("blocklist"); }} className="mt-4 px-5 py-2 rounded-full bg-zinc-900 text-white text-[12px] hover:bg-zinc-700 transition-colors">{t("settings")}</button>
                </div>
              </div>
            );
          }

          return (
            <div className="max-w-3xl mx-auto">
              <button onClick={goHome} className={`flex items-center gap-1.5 text-[12px] mb-4 transition-colors ${hasBg ? "text-white/60 hover:text-white" : "text-zinc-400 hover:text-zinc-700"}`}><ArrowLeft className="size-3.5" /> {t("back")}</button>

              <div className={`rounded-2xl border p-6 mb-6 ${hasBg ? "bg-white/80 border-white/20" : "bg-white/70 border-black/8"}`}>
                <div className="flex items-start gap-5">
                  <div className="relative group shrink-0">
                    <img src={pu.avatar} alt="" className="size-20 rounded-full object-cover" />
                    {isOwn && <button onClick={() => openEdit(pu)} className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"><Camera className="size-5 text-white" /></button>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h1 className="text-[24px] font-semibold leading-tight">{pu.name}</h1>
                      <RoleBadge user={pu} />
                      {!isOwn && me && (
                        <div className="relative ml-auto">
                          <button onClick={() => setProfileMenu((s) => !s)} className="size-8 rounded-full hover:bg-zinc-100 flex items-center justify-center transition-colors"><MoreHorizontal className="size-4 text-zinc-400" /></button>
                          <AnimatePresence>
                            {profileMenu && (
                              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="absolute right-0 mt-1 w-52 bg-white rounded-xl border border-black/8 shadow-lg overflow-hidden z-10">
                                <button onClick={() => { setShowAbout(true); setProfileMenu(false); }} className="w-full px-4 py-2.5 text-left text-[12px] hover:bg-zinc-50 flex items-center gap-2 transition-colors"><Calendar className="size-3.5 text-zinc-400" /> {t("about")}</button>
                                <button onClick={() => { setShowReport(true); setReportReason(""); setReportText(""); setProfileMenu(false); }} className="w-full px-4 py-2.5 text-left text-[12px] hover:bg-zinc-50 flex items-center gap-2 transition-colors"><Flag className="size-3.5 text-zinc-400" /> {t("report")}</button>
                                {!pu.isDev && !pu.isAdmin && (
                                  <button onClick={() => toggleBlock(pu.id)} className={`w-full px-4 py-2.5 text-left text-[12px] flex items-center gap-2 transition-colors ${blockedUsers.includes(pu.id) ? "text-emerald-600 hover:bg-emerald-50" : "text-red-600 hover:bg-red-50"}`}><Ban className="size-3.5" /> {blockedUsers.includes(pu.id) ? t("unblock") : t("block")}</button>
                                )}
                                {(me.isDev || me.isAdmin) && !pu.isDev && (me.isDev || !pu.isAdmin) && (<>
                                  <div className="border-t border-zinc-100 my-1" />
                                  <button onClick={() => { setAdminType("restrict"); setAdminDur(null); setAdminModal(true); setProfileMenu(false); }} className="w-full px-4 py-2.5 text-left text-[12px] text-amber-600 hover:bg-amber-50 flex items-center gap-2 transition-colors"><Clock className="size-3.5" /> {t("restrict")}</button>
                                  <button onClick={() => { setAdminType("ban"); setAdminDur(null); setAdminModal(true); setProfileMenu(false); }} className="w-full px-4 py-2.5 text-left text-[12px] text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"><Ban className="size-3.5" /> {t("ban")}</button>
                                </>)}
                                {me.isDev && !pu.isDev && (<>
                                  <div className="border-t border-zinc-100 my-1" />
                                  <button onClick={() => toggleAdmin(pu.id)} className={`w-full px-4 py-2.5 text-left text-[12px] flex items-center gap-2 transition-colors ${pu.isAdmin ? "text-red-600 hover:bg-red-50" : "text-emerald-600 hover:bg-emerald-50"}`}>
                                    {pu.isAdmin ? <><ShieldX className="size-3.5" /> {t("revokeAdmin")}</> : <><ShieldCheck className="size-3.5" /> {t("grantAdmin")}</>}
                                  </button>
                                </>)}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      )}
                    </div>
                    <p className="text-[12px] text-zinc-400 mt-0.5">@{pu.username}</p>
                    {pu.bio ? <p className="text-[13px] text-zinc-600 mt-2 leading-relaxed">{pu.bio}</p> : isOwn ? <button onClick={() => openEdit(pu)} className="text-[12px] text-zinc-300 mt-2 hover:text-zinc-500 transition-colors">{t("addBio")}</button> : null}
                    <div className="flex items-center gap-1.5 mt-2 text-[11px] text-zinc-400"><Calendar className="size-3" /> {t("joined")} {format(pu.joinedAt, "MMMM yyyy")}</div>
                    <div className="flex items-center gap-5 mt-3">
                      <span className="text-[12px] text-zinc-500"><strong className="font-semibold">{posts.filter((p) => p.authorId === pu.id).length}</strong> {t("posts")}</span>
                      <button onClick={() => setFollowListData({ userId: pu.id, tab: "followers" })} className="text-[12px] text-zinc-500 hover:text-zinc-900 transition-colors"><strong className="font-semibold">{followerCount(pu.id)}</strong> {t("followers")}</button>
                      <button onClick={() => setFollowListData({ userId: pu.id, tab: "following" })} className="text-[12px] text-zinc-500 hover:text-zinc-900 transition-colors"><strong className="font-semibold">{pu.following.length}</strong> {t("following")}</button>
                    </div>
                    <div className="flex gap-2 mt-4">
                      {isOwn ? (
                        <button onClick={() => openEdit(pu)} className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-900 text-white text-[12px] hover:bg-zinc-700 transition-colors"><Edit3 className="size-3.5" /> {t("editProfile")}</button>
                      ) : (<>
                        <button onClick={() => toggleFollow(pu.id)} className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-[12px] transition-colors ${me.following.includes(pu.id) ? "bg-zinc-100 text-zinc-600 hover:bg-zinc-200" : "bg-zinc-900 text-white hover:bg-zinc-700"}`}>
                          {me.following.includes(pu.id) ? <><UserCheck className="size-3.5" /> {t("following")}</> : pu.following.includes(me.id) ? <><UserPlus className="size-3.5" /> {t("followBack")}</> : <><UserPlus className="size-3.5" /> {t("follow")}</>}
                        </button>
                        <button onClick={() => openConvo(pu.id)} className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-zinc-200 text-[12px] hover:bg-zinc-50 transition-colors"><Send className="size-3.5" /> {t("message")}</button>
                      </>)}
                    </div>
                  </div>
                </div>
              </div>

              <div className={`flex gap-1 p-1 rounded-full mb-5 ${hasBg ? "bg-white/30" : "bg-zinc-100"}`}>
                {MEDIA_KEYS.map((k) => {
                  const Icon = MEDIA_ICON[k];
                  const cnt = k === "all" ? posts.filter((p) => p.authorId === profileId).length : posts.filter((p) => p.authorId === profileId && p.mediaType === k).length;
                  return (
                    <button key={k} onClick={() => setMediaFilter(k)} className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-full text-[11px] transition-colors ${mediaFilter === k ? "bg-zinc-900 text-white" : hasBg ? "text-white/60 hover:text-white" : "text-zinc-400 hover:text-zinc-700"}`}>
                      <Icon className="size-3" /> {t(MEDIA_I18N[k])} <span className={`text-[9px] ${mediaFilter === k ? "text-white/60" : "text-zinc-300"}`}>{cnt}</span>
                    </button>
                  );
                })}
              </div>

              {feedPosts.length > 0 ? (
                <div className="space-y-5">{feedPosts.map((p) => <PostCard key={p.id} post={p} me={me} users={users} bg={hasBg} bookmarks={bookmarks} t={t} onLike={() => toggleLike(p.id)} onOpen={() => openPost(p.id)} onShare={() => setShareData(p)} onAuthor={() => goProfile(p.authorId)} onDelete={() => askDel(p.id, p.title)} onBookmark={() => toggleBookmark(p.id)} onView={trackView} onEngagement={trackEngagement} />)}</div>
              ) : (
                <div className="text-center py-16">
                  <Edit3 className={`size-8 mx-auto mb-3 ${hasBg ? "text-white/30" : "text-zinc-300"}`} />
                  <p className={`text-[14px] font-semibold ${hasBg ? "text-white/50" : "text-zinc-400"}`}>{mediaFilter !== "all" ? `${t("noPostsYet")} (${t(MEDIA_I18N[mediaFilter])})` : t("noPostsYet")}</p>
                  {isOwn && mediaFilter === "all" && <button onClick={() => setView("creator")} className="mt-3 px-5 py-2 rounded-full bg-zinc-900 text-white text-[12px] hover:bg-zinc-700 transition-colors">{t("createFirstPost")}</button>}
                </div>
              )}
            </div>
          );
        })()}

        {/* CREATOR */}
        {view === "creator" && (
          <div className="max-w-2xl mx-auto">
            <button onClick={goHome} className="flex items-center gap-1.5 text-[12px] text-zinc-400 hover:text-zinc-700 transition-colors mb-4"><ArrowLeft className="size-3.5" /> {t("back")}</button>
            <div className="rounded-2xl border border-black/8 bg-white/70 p-6">
              <h2 className="text-[20px] font-semibold mb-5">{t("create")}</h2>
              <div className="space-y-4">
                <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder={t("title")} className="w-full bg-transparent border-b-2 border-zinc-200 focus:border-zinc-900 py-3 text-[18px] font-semibold outline-none transition-colors placeholder:text-zinc-300" />
                <div>
                  <textarea value={draft.content} onChange={(e) => setDraft({ ...draft, content: e.target.value })} placeholder={t("writeSomething")} rows={draft.mediaType === "text" ? 8 : 4} className="w-full bg-transparent border border-zinc-200 rounded-xl px-4 py-3 text-[13px] outline-none focus:border-zinc-900 resize-none transition-colors placeholder:text-zinc-300" />
                  {draft.mediaType === "text" && (() => {
                    const wc = draft.content.trim().split(/\s+/).filter(Boolean).length;
                    return <p className={`mt-1 text-[11px] ${wc >= 150 ? "text-emerald-600" : "text-zinc-400"}`}>{wc}/150 {t("wordCount")} {wc >= 150 ? "✓" : ""}</p>;
                  })()}
                </div>
                <input value={draft.tags} onChange={(e) => setDraft({ ...draft, tags: e.target.value })} placeholder={t("tags")} className="w-full bg-transparent border border-zinc-200 rounded-xl px-4 py-3 text-[12px] outline-none focus:border-zinc-900 transition-colors placeholder:text-zinc-300" />
                <div className="flex gap-1.5">
                  {MEDIA_TYPE_KEYS.map((k) => (
                    <button key={k} onClick={() => setDraft({ ...draft, mediaType: k })} className={`px-4 py-2 rounded-full text-[12px] transition-colors ${draft.mediaType === k ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200"}`}>{t(MEDIA_I18N[k])}</button>
                  ))}
                </div>
                {draft.mediaType !== "text" && (
                  <div>
                    <input ref={fileRef} type="file" accept={draft.mediaType === "image" ? "image/*" : draft.mediaType === "video" ? "video/*" : "audio/*"} onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} className="hidden" />
                    <button onClick={() => fileRef.current?.click()} className="w-full py-8 border-2 border-dashed border-zinc-300 rounded-xl text-zinc-400 hover:border-zinc-500 hover:text-zinc-600 transition-colors text-[13px]">
                      {draft.file ? draft.file.name : `${t("clickToUpload")} ${t(MEDIA_I18N[draft.mediaType]).toLowerCase()}`}
                    </button>
                    {draft.mediaType === "video" && draft.durSec !== null && (
                      <p className={`mt-2 text-[11px] ${draft.durSec < 120 ? "text-red-500" : "text-emerald-600"}`}>
                        {t("duration")}: {Math.floor(draft.durSec / 60)}:{String(draft.durSec % 60).padStart(2, "0")}{draft.durSec < 120 && ` (${t("minTwoMin")})`}
                      </p>
                    )}
                  </div>
                )}
                <button onClick={publish} className="w-full py-3 rounded-full bg-zinc-900 text-white text-[13px] font-semibold hover:bg-zinc-700 transition-colors">{t("publish")}</button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ═══ MODALS ═══ */}

      {/* Delete / Archive confirm */}
      <AnimatePresence>{delConfirm && <Modal key="del" onClose={() => setDelConfirm(null)}>
        <div className="w-[340px] bg-white rounded-2xl p-5 shadow-2xl border border-black/5">
          <div className="flex items-center justify-between mb-4"><h2 className="text-[15px] font-semibold">{t("archiveOrDelete")}</h2><CloseButton onClick={() => setDelConfirm(null)} /></div>
          <p className="text-[13px] text-zinc-500 mb-1">&quot;{delConfirm.title}&quot;</p>
          <p className="text-[11px] text-zinc-400 mb-5">{t("archiveDesc")}</p>
          <div className="flex gap-2">
            <button onClick={archivePost} className="flex-1 py-2.5 rounded-full bg-amber-500 text-white text-[12px] hover:bg-amber-400 transition-colors flex items-center justify-center gap-1.5"><Archive className="size-3.5" /> {t("vault")}</button>
            <button onClick={doDel} className="flex-1 py-2.5 rounded-full bg-red-600 text-white text-[12px] hover:bg-red-500 transition-colors flex items-center justify-center gap-1.5"><Trash2 className="size-3.5" /> {t("delete")}</button>
          </div>
          <button onClick={() => setDelConfirm(null)} className="w-full mt-2 py-2 rounded-full border border-zinc-200 text-[12px] hover:bg-zinc-50 transition-colors text-zinc-500">{t("cancel")}</button>
        </div>
      </Modal>}</AnimatePresence>

      {/* Vault */}
      <AnimatePresence>{showRadio && <Modal key="radio" onClose={() => setShowRadio(false)} side>
        <div className="w-[min(92vw,460px)] max-h-[85vh] overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2"><Radio className="size-4 text-red-500" /><h2 className="text-[14px] font-semibold">warĒ Radio</h2>{radioState.live && <span className="rounded-full bg-red-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-red-600">Live</span>}</div>
            <CloseButton onClick={() => setShowRadio(false)} />
          </div>

          <div className="rounded-2xl bg-zinc-950 p-5 text-white">
            <p className="text-[10px] uppercase tracking-[0.3em] text-red-300">Shared live broadcast</p>
            <h3 className="mt-2 text-[24px] font-semibold">{radioState.live ? radioState.title : "warĒ Radio off air"}</h3>
            <p className="mt-2 text-[12px] text-zinc-300">
              {radioState.live ? "One stream hosted by Bonsa + Juan" : "Bonsa or Juan can start one shared show, then the other host can join it."}
            </p>
            {radioState.nowPlaying && <p className="mt-3 rounded-xl bg-white/10 px-3 py-2 text-[12px]">Now playing: {radioState.nowPlaying}</p>}

            <div className="mt-5 grid grid-cols-2 gap-3">
              {radioHosts.map((host) => {
                const active = radioState.activeHostIds?.includes(host.id);
                return (
                  <div key={host.id} className={`rounded-2xl border p-3 ${active ? "border-red-400 bg-red-500/15" : "border-white/10 bg-white/5"}`}>
                    <div className="flex items-center gap-2">
                      <img src={host.avatar} className="size-8 rounded-full object-cover" />
                      <div>
                        <p className="text-[12px] font-semibold">{host.name}</p>
                        <p className="text-[9px] uppercase tracking-wide text-zinc-400">{active ? "Mic live" : "Not joined"}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex items-center gap-3">
              <div className={`size-12 rounded-full flex items-center justify-center ${radioState.live ? "bg-red-500 animate-pulse" : "bg-white/10"}`}><Mic className="size-5" /></div>
              <div>
                <p className="text-[12px] font-semibold">{radioState.live ? `${activeRadioHosts.length}/2 hosts connected` : "Ready for a host"}</p>
                <p className="text-[10px] text-zinc-400">{micActive ? "Your microphone is connected to the host room" : "Frontend demo: real public audio still needs WebRTC/LiveKit/Supabase signaling"}</p>
              </div>
            </div>
          </div>

          {canHostRadio ? (
            <div className="mt-5 space-y-3">
              {!radioState.live && <input value={radioTitle} onChange={(e) => setRadioTitle(e.target.value)} placeholder="Show title" className="w-full rounded-xl border border-zinc-200 px-3 py-3 text-[12px] outline-none focus:border-zinc-900" />}
              <input value={nowPlaying} onChange={(e) => setNowPlaying(e.target.value)} placeholder="Now playing / topic" className="w-full rounded-xl border border-zinc-200 px-3 py-3 text-[12px] outline-none focus:border-zinc-900" />
              {!radioState.live ? (
                <button onClick={startRadio} className="w-full rounded-full bg-red-600 py-3 text-[12px] font-semibold text-white hover:bg-red-500 flex items-center justify-center gap-2"><Mic className="size-4" /> Start Shared Broadcast</button>
              ) : isOnRadio ? (
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={leaveRadio} className="rounded-full border border-zinc-200 py-3 text-[12px] font-semibold hover:bg-zinc-50 flex items-center justify-center gap-2"><Mic className="size-4" /> Leave Mic</button>
                  <button onClick={stopRadio} className="rounded-full bg-zinc-900 py-3 text-[12px] font-semibold text-white hover:bg-zinc-700 flex items-center justify-center gap-2"><Square className="size-4" /> End Show</button>
                </div>
              ) : (
                <button onClick={joinRadio} className="w-full rounded-full bg-red-600 py-3 text-[12px] font-semibold text-white hover:bg-red-500 flex items-center justify-center gap-2"><Mic className="size-4" /> Join as Co-Host</button>
              )}
              {radioState.live && <button onClick={() => setRadioState((prev) => ({ ...prev, nowPlaying: nowPlaying.trim() }))} className="w-full rounded-full border border-zinc-200 py-2 text-[11px] font-semibold hover:bg-zinc-50">Update Now Playing</button>}
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-zinc-200 p-4 text-[12px] text-zinc-500">Listeners see one shared warĒ Radio stream hosted by Bonsa and Juan. Only those two accounts can start, join, or end the broadcast.</div>
          )}

          <div className="mt-5 rounded-2xl bg-amber-50 p-4 text-[11px] leading-relaxed text-amber-800">
            This version makes warĒ Radio work as one co-host broadcast room in the app UI. For real audio between different devices and public listeners, the next step is connecting these controls to WebRTC/LiveKit or Supabase Realtime signaling.
          </div>
        </div>
      </Modal>}</AnimatePresence>

      <AnimatePresence>{showVault && <Modal key="vault" onClose={() => setShowVault(false)} side>
        <div className="w-[400px] max-h-[80vh] bg-white rounded-2xl shadow-2xl border border-black/5 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-zinc-100 shrink-0">
            <div className="flex items-center gap-2"><Archive className="size-4 text-amber-500" /><h2 className="text-[14px] font-semibold">{t("vault")}</h2><span className="text-[10px] text-zinc-400">({vaultPosts.length})</span></div>
            <CloseButton onClick={() => setShowVault(false)} />
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            {vaultPosts.length > 0 ? (
              <div className="space-y-2">{vaultPosts.map((p) => (
                <div key={p.id} className="rounded-xl border border-zinc-200 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <img src={p.authorAvatar} alt="" className="size-6 rounded-full object-cover" />
                    <span className="text-[11px] font-semibold">{p.authorName}</span>
                    <span className="text-[9px] text-zinc-400 ml-auto">{formatDistanceToNow(p.createdAt)} {t("ago")}</span>
                  </div>
                  <h3 className="text-[14px] font-semibold mb-1">{p.title}</h3>
                  {p.content && <p className="text-[12px] text-zinc-500 line-clamp-2 mb-3">{p.content}</p>}
                  <div className="flex gap-2">
                    <button onClick={() => restoreFromVault(p.id)} className="flex-1 py-2 rounded-full bg-zinc-900 text-white text-[11px] hover:bg-zinc-700 transition-colors flex items-center justify-center gap-1.5">{t("restorePost")}</button>
                    <button onClick={() => deleteFromVault(p.id)} className="flex-1 py-2 rounded-full border border-red-200 text-red-600 text-[11px] hover:bg-red-50 transition-colors flex items-center justify-center gap-1.5"><Trash2 className="size-3" /> {t("deletePermanently")}</button>
                  </div>
                </div>
              ))}</div>
            ) : (
              <div className="text-center py-12">
                <Archive className="size-10 text-zinc-300 mx-auto mb-3" />
                <p className="text-[13px] font-semibold text-zinc-400">{t("emptyVault")}</p>
                <p className="text-[11px] text-zinc-300 mt-1">{t("emptyVaultDesc")}</p>
              </div>
            )}
          </div>
        </div>
      </Modal>}</AnimatePresence>

      {/* Post detail */}
      <AnimatePresence>{openPostId && (() => {
        const post = posts.find((p) => p.id === openPostId);
        if (!post) return null;
        const author = users.find((u) => u.id === post.authorId);
        const liked = post.likedBy.includes(me.id);
        const canDel = post.authorId === me.id || (me.isDev && !author?.isDev) || (me.isAdmin && !author?.isDev && !author?.isAdmin);
        return <Modal key="post" onClose={closePost}>
          <div className="w-[90vw] max-w-2xl max-h-[80vh] bg-white rounded-2xl shadow-2xl border border-black/5 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-zinc-100 shrink-0">
              <button onClick={() => { goProfile(post.authorId); closePost(); }} className="flex items-center gap-2.5">
                <img src={post.authorAvatar} alt="" className="size-9 rounded-full object-cover" />
                <div className="text-left"><div className="flex items-center"><span className="text-[13px] font-semibold">{post.authorName}</span>{author && <RoleBadge user={author} />}</div><p className="text-[10px] text-zinc-400">@{post.username}</p></div>
              </button>
              <div className="flex items-center gap-2">
                {canDel && <button onClick={() => askDel(post.id, post.title)} className="size-8 rounded-full hover:bg-red-50 flex items-center justify-center transition-colors"><Trash2 className="size-4 text-red-400" /></button>}
                <CloseButton onClick={closePost} />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <h2 className="text-[22px] font-semibold mb-3 leading-snug">{post.title}</h2>
              {post.content && <p className="text-[14px] text-zinc-600 leading-snug whitespace-pre-line mb-3">{post.content}</p>}
              {post.mediaUrl && post.mediaType === "image" && <img src={post.mediaUrl} alt="" className="w-full rounded-xl mb-4" />}
              {post.mediaUrl && post.mediaType === "video" && <video src={post.mediaUrl} controls className="w-full rounded-xl mb-4" />}
              <div className="flex items-center gap-5 py-3 border-y border-zinc-100 mb-5">
                <button onClick={() => toggleLike(post.id)} className={`flex items-center gap-1.5 text-[12px] transition-colors ${liked ? "text-red-500" : "text-zinc-400 hover:text-zinc-700"}`}><Heart className={`size-4 ${liked ? "fill-current" : ""}`} /> {post.likes}</button>
                <span className="flex items-center gap-1.5 text-[12px] text-zinc-400"><MessageCircle className="size-4" /> {post.comments.length}</span>
                <button onClick={() => setShareData(post)} className="flex items-center gap-1.5 text-[12px] text-zinc-400 hover:text-zinc-700 transition-colors"><Share2 className="size-4" /> {t("share")}</button>
              </div>
              <h3 className="text-[14px] font-semibold mb-3">{t("comments")}</h3>
              {post.comments.length > 0 ? (
                <div className="space-y-3 mb-4">{post.comments.map((c) => (
                  <div key={c.id} className="flex gap-2.5">
                    <div className="size-7 rounded-full bg-black flex items-center justify-center text-[10px] font-semibold text-white shrink-0">{c.authorName[0]}</div>
                    <div><div className="flex items-center gap-2"><span className="text-[12px] font-semibold">{c.authorName}</span><span className="text-[9px] text-zinc-400">{formatDistanceToNow(c.createdAt)} {t("ago")}</span></div><p className="text-[12px] text-zinc-600 mt-0.5">{c.text}</p></div>
                  </div>
                ))}</div>
              ) : <p className="text-[12px] text-zinc-400 mb-4">{t("noComments")}</p>}
              <div className="flex gap-2.5">
                <img src={me.avatar} alt="" className="size-7 rounded-full object-cover shrink-0" />
                <div className="flex-1 flex gap-2">
                  <input value={commentText} onChange={(e) => setCommentText(e.target.value)} placeholder={t("addComment")} className="flex-1 border border-zinc-200 rounded-full px-3.5 py-2 text-[12px] outline-none focus:border-zinc-900 transition-colors placeholder:text-zinc-300" onKeyDown={(e) => e.key === "Enter" && commentText.trim() && addComment(post.id, commentText)} />
                  <button onClick={() => commentText.trim() && addComment(post.id, commentText)} className="px-4 py-2 rounded-full bg-zinc-900 text-white text-[11px] hover:bg-zinc-700 transition-colors">{t("post")}</button>
                </div>
              </div>
            </div>
          </div>
        </Modal>;
      })()}</AnimatePresence>

      {/* Share */}
      <AnimatePresence>{shareData && <Modal key="share" onClose={() => setShareData(null)}>
        <div className="w-[340px] max-h-[70vh] bg-white rounded-2xl shadow-2xl border border-black/5 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-zinc-100 shrink-0"><h2 className="text-[14px] font-semibold">{t("share")}</h2><CloseButton onClick={() => setShareData(null)} /></div>
          <div className="p-4 border-b border-zinc-100 shrink-0"><p className="text-[12px] font-semibold truncate">{shareData.title}</p><p className="text-[10px] text-zinc-400">{t("by")} {shareData.authorName}</p></div>
          <div className="flex-1 overflow-y-auto p-4">
            <button onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/post/${shareData.id}`); flash(t("linkCopied")); setShareData(null); }} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-zinc-50 transition-colors mb-3">
              <div className="size-9 rounded-full bg-zinc-100 flex items-center justify-center"><Copy className="size-4 text-zinc-500" /></div>
              <div className="text-left"><p className="text-[12px] font-semibold">{t("copyLink")}</p><p className="text-[10px] text-zinc-400">{t("copyPostUrl")}</p></div>
            </button>
            {connections.length > 0 ? (<><p className="text-[9px] uppercase tracking-wider text-zinc-300 mb-2">{t("sendTo")}</p>{connections.map((u) => (
              <button key={u.id} onClick={() => shareToUser(u.id, shareData)} className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-zinc-50 transition-colors">
                <div className="flex items-center gap-2.5"><img src={u.avatar} alt="" className="size-8 rounded-full object-cover" /><div className="text-left"><p className="text-[12px] font-semibold">{u.name}</p><p className="text-[10px] text-zinc-400">@{u.username}</p></div></div>
                <Send className="size-3.5 text-zinc-400" />
              </button>
            ))}</>) : <p className="text-[11px] text-zinc-400 text-center py-4">{t("followToShare")}</p>}
          </div>
        </div>
      </Modal>}</AnimatePresence>

      {/* Activity */}
      <AnimatePresence>{showActivity && <Modal key="activity" onClose={() => setShowActivity(false)} side>
        <div className="w-[360px] max-h-[70vh] bg-white rounded-2xl shadow-2xl border border-black/5 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-zinc-100 shrink-0"><h2 className="text-[14px] font-semibold">{t("activity")}</h2><CloseButton onClick={() => setShowActivity(false)} /></div>
          <div className="flex gap-1 p-1 mx-4 mt-3 bg-zinc-100 rounded-full shrink-0">
            <button onClick={() => setActivityTab("notifs")} className={`flex-1 py-1.5 text-[11px] rounded-full transition-colors ${activityTab === "notifs" ? "bg-zinc-900 text-white" : "text-zinc-500"}`}>{t("notifications")}</button>
            <button onClick={() => setActivityTab("likes")} className={`flex-1 py-1.5 text-[11px] rounded-full transition-colors ${activityTab === "likes" ? "bg-zinc-900 text-white" : "text-zinc-500"}`}>{t("liked")}</button>
            <button onClick={() => setActivityTab("bookmarks")} className={`flex-1 py-1.5 text-[11px] rounded-full transition-colors ${activityTab === "bookmarks" ? "bg-zinc-900 text-white" : "text-zinc-500"}`}>{t("saved")}</button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            {activityTab === "notifs" ? (() => {
              const list = notifications.filter((n) => n.fromUserId !== me.id).slice(0, 30);
              if (!list.length) return <p className="text-center text-[12px] text-zinc-400 py-8">{t("noNotifications")}</p>;
              return <div className="space-y-1">{list.map((n) => {
                const from = users.find((u) => u.id === n.fromUserId);
                return <button key={n.id} onClick={() => {
                  setNotifications((p) => p.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
                  if (n.postId) { openPost(n.postId); setShowActivity(false); }
                  else { goProfile(n.fromUserId); setShowActivity(false); }
                }} className={`w-full flex items-center gap-2.5 p-2.5 rounded-xl text-left transition-colors hover:bg-zinc-50 ${!n.read ? "bg-blue-50/50" : ""}`}>
                  <img src={from?.avatar || DEFAULT_AVATAR} alt="" className="size-8 rounded-full object-cover shrink-0" />
                  <div className="flex-1 min-w-0"><p className="text-[11px] text-zinc-700 leading-snug">{n.message}</p><p className="text-[9px] text-zinc-400 mt-0.5">{formatDistanceToNow(n.createdAt)} {t("ago")}</p></div>
                  {!n.read && <span className="size-2 rounded-full bg-blue-500 shrink-0" />}
                </button>;
              })}</div>;
            })() : activityTab === "likes" ? (
              likedPosts.length > 0 ? <div className="space-y-1">{likedPosts.map((p) => (
                <button key={p.id} onClick={() => { openPost(p.id); setShowActivity(false); }} className="w-full text-left p-2.5 rounded-xl hover:bg-zinc-50 transition-colors">
                  <div className="flex items-center gap-2.5"><Heart className="size-3.5 text-red-400 fill-current shrink-0" /><div className="flex-1 min-w-0"><p className="text-[12px] font-semibold truncate">{p.title}</p><p className="text-[10px] text-zinc-400">{t("by")} {p.authorName} · {formatDistanceToNow(p.createdAt)} {t("ago")}</p></div></div>
                </button>
              ))}</div> : <p className="text-center text-[12px] text-zinc-400 py-8">{t("noLikedPosts")}</p>
            ) : (() => {
              const savedPosts = posts.filter((p) => bookmarks.includes(p.id));
              if (!savedPosts.length) return <p className="text-center text-[12px] text-zinc-400 py-8">{t("noSavedPosts")}</p>;
              return <div className="space-y-1">{savedPosts.map((p) => (
                <div key={p.id} className="flex items-center gap-2 p-2.5 rounded-xl hover:bg-zinc-50 transition-colors group">
                  <button onClick={() => { openPost(p.id); setShowActivity(false); }} className="flex items-center gap-2.5 flex-1 min-w-0 text-left">
                    <Bookmark className="size-3.5 text-amber-500 fill-current shrink-0" />
                    <div className="flex-1 min-w-0"><p className="text-[12px] font-semibold truncate">{p.title}</p><p className="text-[10px] text-zinc-400">{t("by")} {p.authorName} · {formatDistanceToNow(p.createdAt)} {t("ago")}</p></div>
                  </button>
                  <button onClick={() => toggleBookmark(p.id)} className="size-6 rounded-full hover:bg-red-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all" title={t("remove")}><X className="size-3 text-red-400" /></button>
                </div>
              ))}</div>;
            })()}
          </div>
        </div>
      </Modal>}</AnimatePresence>

      {/* Analytics */}
      <AnimatePresence>{showAnalytics && <Modal key="analytics" onClose={() => setShowAnalytics(false)} side>
        <div className="w-[400px] max-h-[80vh] bg-white rounded-2xl shadow-2xl border border-black/5 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-zinc-100 shrink-0"><h2 className="text-[14px] font-semibold">{t("analytics")}</h2><CloseButton onClick={() => setShowAnalytics(false)} /></div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <div className="flex gap-1 p-1 bg-zinc-100 rounded-full">{(["daily", "weekly", "monthly", "yearly"] as Period[]).map((p) => <button key={p} onClick={() => setPeriod(p)} className={`flex-1 py-1.5 text-[11px] rounded-full transition-colors ${period === p ? "bg-zinc-900 text-white" : "text-zinc-500"}`}>{t(p)}</button>)}</div>
            {(() => {
              const myPosts = posts.filter((p) => p.authorId === me.id);
              const myPostIds = new Set(myPosts.map((p) => p.id));
              const now = new Date();
              const cutoff = period === "daily" ? new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() : period === "weekly" ? Date.now() - 604800000 : period === "yearly" ? new Date(now.getFullYear(), 0, 1).getTime() : new Date(now.getFullYear(), now.getMonth(), 1).getTime();
              const label = period === "daily" ? t("today") : period === "weekly" ? t("thisWeek") : period === "yearly" ? t("thisYear") : t("thisMonth");
              const periodViews = postViews.filter((v) => myPostIds.has(v.postId) && v.at >= cutoff);
              let periodLikes = 0;
              myPosts.forEach((p) => { Object.values(p.likeTimestamps || {}).forEach((ts) => { if (ts >= cutoff) periodLikes++; }); });
              const periodComments = myPosts.reduce((s, p) => s + p.comments.filter((c) => c.createdAt >= cutoff).length, 0);
              const periodEng = engData.filter((e) => myPostIds.has(e.postId) && e.at >= cutoff);
              const avgTime = periodEng.length > 0 ? Math.round(periodEng.reduce((s, e) => s + e.seconds, 0) / periodEng.length) : 0;
              const viewsByPost = new Map<string, number>();
              periodViews.forEach((v) => viewsByPost.set(v.postId, (viewsByPost.get(v.postId) || 0) + 1));
              return <>
                <div className="grid grid-cols-2 gap-2">
                  <div className="text-center p-3 bg-zinc-50 rounded-xl"><Eye className="size-4 mx-auto mb-1.5 text-zinc-400" /><p className="text-[20px] font-semibold">{periodViews.length}</p><p className="text-[9px] text-zinc-400">{label} {t("views")}</p></div>
                  <div className="text-center p-3 bg-zinc-50 rounded-xl"><Heart className="size-4 mx-auto mb-1.5 text-zinc-400" /><p className="text-[20px] font-semibold">{periodLikes}</p><p className="text-[9px] text-zinc-400">{label} {t("likes")}</p></div>
                  <div className="text-center p-3 bg-zinc-50 rounded-xl"><MessageCircle className="size-4 mx-auto mb-1.5 text-zinc-400" /><p className="text-[20px] font-semibold">{periodComments}</p><p className="text-[9px] text-zinc-400">{label} {t("comments")}</p></div>
                  <div className="text-center p-3 bg-zinc-50 rounded-xl"><Clock className="size-4 mx-auto mb-1.5 text-zinc-400" /><p className="text-[20px] font-semibold">{avgTime}s</p><p className="text-[9px] text-zinc-400">{t("avgViewTime")}</p></div>
                </div>
                {myPosts.length > 0 ? (
                  <>
                    <GrowthChart posts={myPosts} users={users} userId={me.id} period={period} t={t} />
                    <div><h3 className="text-[12px] font-semibold mb-2">{t("topPosts")}</h3>{[...myPosts].sort((a, b) => (viewsByPost.get(b.id) || 0) - (viewsByPost.get(a.id) || 0) || b.likes - a.likes).slice(0, 3).map((p) => (
                      <div key={p.id} className="flex items-center justify-between p-2.5 bg-zinc-50 rounded-xl mb-1.5"><p className="text-[12px] truncate flex-1 mr-2">{p.title}</p><span className="text-[10px] text-zinc-400 shrink-0">{viewsByPost.get(p.id) || 0} {t("views")} · {p.likes} {t("likes")}</span></div>
                    ))}</div>
                  </>
                ) : (
                  <div className="rounded-2xl border border-dashed border-zinc-200 p-6 text-center text-[12px] text-zinc-400">Publish a post to start collecting analytics.</div>
                )}
              </>;
            })()}
          </div>
        </div>
      </Modal>}</AnimatePresence>

      {/* Messages */}
      <AnimatePresence>{showMsgs && <Modal key="msgs" onClose={() => { setShowMsgs(false); setActiveConvo(null); }} side>
        <div className="w-[400px] h-[500px] bg-white rounded-2xl shadow-2xl border border-black/5 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-zinc-100 shrink-0">
            {activeConvo ? <button onClick={() => { goProfile(activeConvo); setShowMsgs(false); setActiveConvo(null); }} className="text-[14px] font-semibold hover:underline">{users.find((u) => u.id === activeConvo)?.name ?? t("messages")}</button> : <h2 className="text-[14px] font-semibold">{t("messages")}</h2>}
            <div className="flex items-center gap-2">{activeConvo && <button onClick={() => setActiveConvo(null)} className="text-[11px] text-zinc-400 hover:text-zinc-700 transition-colors">{t("back")}</button>}<CloseButton onClick={() => { setShowMsgs(false); setActiveConvo(null); }} /></div>
          </div>
          <div className="flex-1 overflow-hidden">
            {activeConvo ? (
              <div className="h-full flex flex-col">
                <div className="flex-1 overflow-y-auto p-4 space-y-2">{convoMsgs.map((m) => {
                  const isMe = m.senderId === me.id;
                  const sp = m.postId ? posts.find((p) => p.id === m.postId) : null;
                  return <div key={m.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                    {sp ? <button onClick={() => { openPost(sp.id); setShowMsgs(false); setActiveConvo(null); }} className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-left transition-colors ${isMe ? "bg-zinc-900 text-white hover:bg-zinc-800" : "bg-zinc-100 hover:bg-zinc-200"}`}>
                      <p className={`text-[9px] uppercase tracking-wider mb-1 ${isMe ? "text-zinc-400" : "text-zinc-500"}`}>{t("sharedPost")}</p>
                      <p className="text-[12px] font-semibold">{sp.title}</p>
                      <p className={`text-[10px] mt-0.5 ${isMe ? "text-zinc-400" : "text-zinc-500"}`}>{t("tapToView")}</p>
                    </button> : <div className={`max-w-[80%] rounded-2xl px-4 py-2 ${isMe ? "bg-zinc-900 text-white" : "bg-zinc-100"}`}>
                      <p className="text-[13px]">{m.text}</p><p className={`text-[9px] mt-0.5 ${isMe ? "text-zinc-400" : "text-zinc-500"}`}>{formatDistanceToNow(m.createdAt)} {t("ago")}</p>
                    </div>}
                  </div>;
                })}<div ref={msgsEnd} /></div>
                <div className="p-3 border-t border-zinc-100 shrink-0"><div className="flex gap-2">
                  <input value={msgText} onChange={(e) => setMsgText(e.target.value)} placeholder={t("typeMessage")} className="flex-1 border border-zinc-200 rounded-full px-3.5 py-2 text-[12px] outline-none focus:border-zinc-900 transition-colors placeholder:text-zinc-300" onKeyDown={(e) => { if (e.key === "Enter" && msgText.trim()) { sendMsg(activeConvo, msgText); setMsgText(""); } }} />
                  <button onClick={() => { if (msgText.trim()) { sendMsg(activeConvo, msgText); setMsgText(""); } }} className="size-9 rounded-full bg-zinc-900 flex items-center justify-center hover:bg-zinc-700 transition-colors"><Send className="size-3.5 text-white" /></button>
                </div></div>
              </div>
            ) : (
              <div className="h-full overflow-y-auto p-4">
                {conversations.length > 0 && <div className="space-y-1 mb-4">{conversations.map((c) => (
                  <button key={c.userId} onClick={() => { setActiveConvo(c.userId); markRead(c.userId); }} className="w-full flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-zinc-50 transition-colors">
                    <img src={c.userAvatar} alt="" className="size-9 rounded-full object-cover" />
                    <div className="flex-1 text-left min-w-0"><p className="text-[12px] font-semibold truncate">{c.userName}</p><p className="text-[10px] text-zinc-400 truncate">{c.lastMessage}</p></div>
                    {c.unread > 0 && <span className="size-4 rounded-full bg-red-500 text-white text-[8px] flex items-center justify-center">{c.unread}</span>}
                  </button>
                ))}</div>}
                {(() => {
                  const fresh = connections.filter((u) => !conversations.some((c) => c.userId === u.id));
                  if (!fresh.length && !conversations.length) return <p className="text-[11px] text-zinc-400 text-center py-8">{t("followPeople")}</p>;
                  if (!fresh.length) return null;
                  return <div className="pt-3 border-t border-zinc-100"><p className="text-[9px] uppercase tracking-wider text-zinc-300 mb-2">{t("peopleYouFollow")}</p>{fresh.map((u) => <button key={u.id} onClick={() => { setActiveConvo(u.id); markRead(u.id); }} className="w-full flex items-center gap-2.5 p-2 rounded-xl hover:bg-zinc-50 transition-colors"><img src={u.avatar} alt="" className="size-8 rounded-full object-cover" /><span className="text-[12px]">{u.name}</span></button>)}</div>;
                })()}
              </div>
            )}
          </div>
        </div>
      </Modal>}</AnimatePresence>

      {/* Follow list */}
      <AnimatePresence>{followListData && <Modal key="follows" onClose={() => setFollowListData(null)}>
        <div className="w-[340px] max-h-[70vh] bg-white rounded-2xl shadow-2xl border border-black/5 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-zinc-100 shrink-0">
            <div className="flex gap-1 p-1 bg-zinc-100 rounded-full flex-1 mr-3">
              <button onClick={() => setFollowListData({ ...followListData, tab: "followers" })} className={`flex-1 py-1.5 text-[11px] rounded-full transition-colors ${followListData.tab === "followers" ? "bg-zinc-900 text-white" : "text-zinc-500"}`}>{t("followers")}</button>
              <button onClick={() => setFollowListData({ ...followListData, tab: "following" })} className={`flex-1 py-1.5 text-[11px] rounded-full transition-colors ${followListData.tab === "following" ? "bg-zinc-900 text-white" : "text-zinc-500"}`}>{t("following")}</button>
            </div>
            <CloseButton onClick={() => setFollowListData(null)} />
          </div>
          <div className="flex-1 overflow-y-auto p-4">{(() => {
            const list = followListData.tab === "followers" ? getFollowers(followListData.userId) : getFollowing(followListData.userId);
            if (!list.length) return <p className="text-center text-[12px] text-zinc-400 py-8">{followListData.tab === "followers" ? t("noFollowersYet") : t("notFollowingAnyone")}</p>;
            return <div className="space-y-1">{list.map((u) => (
              <div key={u.id} className="flex items-center justify-between p-2.5 rounded-xl hover:bg-zinc-50 transition-colors">
                <button onClick={() => { goProfile(u.id); setFollowListData(null); }} className="flex items-center gap-2.5">
                  <img src={u.avatar} alt="" className="size-9 rounded-full object-cover" />
                  <div className="text-left"><div className="flex items-center"><span className="text-[12px] font-semibold">{u.name}</span><RoleBadge user={u} /></div><p className="text-[10px] text-zinc-400">@{u.username}</p></div>
                </button>
                {u.id !== me.id && <button onClick={() => toggleFollow(u.id)} className={`px-3 py-1.5 rounded-full text-[10px] font-semibold transition-colors ${me.following.includes(u.id) ? "bg-zinc-100 text-zinc-600" : "bg-zinc-900 text-white"}`}>{me.following.includes(u.id) ? t("following") : u.following.includes(me.id) ? t("followBack") : t("follow")}</button>}
              </div>
            ))}</div>;
          })()}</div>
        </div>
      </Modal>}</AnimatePresence>

      {/* About */}
      <AnimatePresence>{showAbout && pu && <Modal key="about" onClose={() => setShowAbout(false)}>
        <div className="w-[300px] bg-white rounded-2xl p-5 shadow-2xl border border-black/5">
          <div className="flex items-center justify-between mb-4"><h2 className="text-[14px] font-semibold">{t("about")} {pu.name}</h2><CloseButton onClick={() => setShowAbout(false)} /></div>
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 text-[12px]"><Calendar className="size-4 text-zinc-400" /> {t("joined")} {format(pu.joinedAt, "MMMM yyyy")}</div>
            <div className="flex items-center gap-2.5 text-[12px]"><MapPin className="size-4 text-zinc-400" /> {pu.country || t("notSpecified")}</div>
            <div className="flex items-center gap-2.5 text-[12px]"><Edit3 className="size-4 text-zinc-400" /> {posts.filter((p) => p.authorId === pu.id).length} {t("posts")}</div>
            <div className="flex items-center gap-2.5 text-[12px]"><User className="size-4 text-zinc-400" /> {followerCount(pu.id)} {t("followers")}</div>
          </div>
        </div>
      </Modal>}</AnimatePresence>

      {/* Report */}
      <AnimatePresence>{showReport && <Modal key="report" onClose={() => setShowReport(false)}>
        <div className="w-[340px] bg-white rounded-2xl p-5 shadow-2xl border border-black/5">
          <div className="flex items-center justify-between mb-4"><div className="flex items-center gap-2"><Flag className="size-4 text-red-500" /><h2 className="text-[14px] font-semibold">{t("report")}</h2></div><CloseButton onClick={() => setShowReport(false)} /></div>
          <div className="space-y-3">
            <div className="space-y-1.5">{REPORT_REASON_KEYS.map((r) => <button key={r} onClick={() => setReportReason(r)} className={`w-full text-left px-3.5 py-2.5 rounded-xl text-[12px] border transition-colors ${reportReason === r ? "border-zinc-900 bg-zinc-50" : "border-zinc-200 hover:border-zinc-300"}`}>{t(r)}</button>)}</div>
            <textarea value={reportText} onChange={(e) => setReportText(e.target.value)} rows={3} placeholder={t("additionalDetails")} className="w-full border border-zinc-200 rounded-xl px-3.5 py-2.5 text-[12px] outline-none focus:border-zinc-900 resize-none transition-colors placeholder:text-zinc-300" />
            <div className="flex gap-2"><button onClick={() => setShowReport(false)} className="flex-1 py-2.5 rounded-full border border-zinc-200 text-[12px] hover:bg-zinc-50 transition-colors">{t("cancel")}</button><button onClick={submitReport} className="flex-1 py-2.5 rounded-full bg-red-600 text-white text-[12px] hover:bg-red-500 transition-colors">{t("submit")}</button></div>
          </div>
        </div>
      </Modal>}</AnimatePresence>

      {/* Admin action */}
      <AnimatePresence>{adminModal && pu && <Modal key="admin" onClose={() => setAdminModal(false)}>
        <div className="w-[340px] bg-white rounded-2xl p-5 shadow-2xl border border-black/5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">{adminType === "ban" ? <Ban className="size-4 text-red-500" /> : <Clock className="size-4 text-amber-500" />}<h2 className="text-[14px] font-semibold">{adminType === "ban" ? t("ban") : t("restrict")} {pu.name}</h2></div>
            <CloseButton onClick={() => setAdminModal(false)} />
          </div>
          <p className="text-[11px] text-zinc-400 mb-3">{adminType === "ban" ? t("unableToAccess") : t("unableToPost")}</p>
          <div className="space-y-1.5 mb-4">{DURATIONS.map((d) => <button key={d.key} onClick={() => setAdminDur(d.ms)} className={`w-full text-left px-3.5 py-2.5 rounded-xl text-[12px] border transition-colors ${adminDur === d.ms ? (adminType === "ban" ? "border-red-500 bg-red-50" : "border-amber-500 bg-amber-50") : "border-zinc-200 hover:border-zinc-300"}`}>{t(d.key)}</button>)}</div>
          <div className="flex gap-2">
            <button onClick={() => setAdminModal(false)} className="flex-1 py-2.5 rounded-full border border-zinc-200 text-[12px] hover:bg-zinc-50 transition-colors">{t("cancel")}</button>
            <button onClick={doAdmin} disabled={adminDur === null} className={`flex-1 py-2.5 rounded-full text-white text-[12px] transition-colors ${adminType === "ban" ? "bg-red-600 hover:bg-red-500" : "bg-amber-600 hover:bg-amber-500"} ${adminDur === null ? "opacity-50 cursor-not-allowed" : ""}`}>{t("confirm")}</button>
          </div>
        </div>
      </Modal>}</AnimatePresence>

      {/* Edit profile */}
      <AnimatePresence>{editingProfile && <Modal key="edit" onClose={() => setEditingProfile(false)}>
        <div className="w-[360px] max-h-[85vh] overflow-y-auto bg-white rounded-2xl p-5 shadow-2xl border border-black/5">
          <div className="flex items-center justify-between mb-4"><h2 className="text-[15px] font-semibold">{t("editProfile")}</h2><CloseButton onClick={() => setEditingProfile(false)} /></div>
          <div className="space-y-4">
            <div className="flex flex-col items-center">
              <div className="relative group"><img src={editAvatar || DEFAULT_AVATAR} alt="" className="size-20 rounded-full object-cover border-2 border-zinc-200" /><button onClick={() => avatarRef.current?.click()} className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"><Camera className="size-5 text-white" /></button><input ref={avatarRef} type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setEditAvatar(await fileToBase64(f)); }} /></div>
              <button onClick={() => avatarRef.current?.click()} className="mt-1.5 text-[10px] text-zinc-400 hover:text-zinc-700 transition-colors">{t("changePhoto")}</button>
            </div>
            <div><label className="text-[10px] text-zinc-400 mb-1 block uppercase tracking-wider">{t("pageBackground")}</label>
              <div className="relative w-full h-20 rounded-xl border border-zinc-200 overflow-hidden group cursor-pointer" onClick={() => coverRef.current?.click()}>
                {editCover ? <img src={editCover} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full bg-zinc-50 flex items-center justify-center"><p className="text-[10px] text-zinc-400">{t("noBackground")}</p></div>}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center"><span className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] text-white bg-black/50 px-2.5 py-1 rounded-full flex items-center gap-1"><ImageIcon className="size-3" /> {editCover ? t("change") : t("add")}</span></div>
                <input ref={coverRef} type="file" accept="image/*,.gif" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setEditCover(await fileToBase64(f)); }} />
              </div>
              {editCover && <button onClick={() => setEditCover("")} className="mt-1 text-[9px] text-red-500 hover:text-red-700 transition-colors">{t("remove")}</button>}
            </div>
            <div><label className="text-[10px] text-zinc-400 mb-1 block uppercase tracking-wider">{t("name")}</label><input value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full border border-zinc-200 rounded-xl px-3.5 py-2.5 text-[13px] outline-none focus:border-zinc-900 transition-colors" /></div>
            <div><label className="text-[10px] text-zinc-400 mb-1 block uppercase tracking-wider">{t("bio")}</label><textarea value={editBio} onChange={(e) => setEditBio(e.target.value)} rows={3} placeholder={t("tellWorld")} className="w-full border border-zinc-200 rounded-xl px-3.5 py-2.5 text-[13px] outline-none focus:border-zinc-900 resize-none transition-colors placeholder:text-zinc-300" /></div>
            <div><label className="text-[10px] text-zinc-400 mb-1 block uppercase tracking-wider">{t("country")}</label><input value={editCountry} onChange={(e) => setEditCountry(e.target.value)} placeholder={t("whereAreYou")} className="w-full border border-zinc-200 rounded-xl px-3.5 py-2.5 text-[13px] outline-none focus:border-zinc-900 transition-colors placeholder:text-zinc-300" /></div>
            <div className="flex gap-2 pt-1"><button onClick={() => setEditingProfile(false)} className="flex-1 py-2.5 rounded-full border border-zinc-200 text-[12px] hover:bg-zinc-50 transition-colors">{t("cancel")}</button><button onClick={saveProfile} className="flex-1 py-2.5 rounded-full bg-zinc-900 text-white text-[12px] hover:bg-zinc-700 transition-colors">{t("save")}</button></div>
          </div>
        </div>
      </Modal>}</AnimatePresence>

      {/* Settings */}
      <AnimatePresence>{showSettings && <Modal key="settings" onClose={() => setShowSettings(false)} side>
        <div className="w-[420px] max-h-[80vh] bg-white rounded-2xl shadow-2xl border border-black/5 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-zinc-100 shrink-0">
            <div className="flex items-center gap-2"><Settings className="size-4 text-zinc-400" /><h2 className="text-[14px] font-semibold">{t("settings")}</h2></div>
            <CloseButton onClick={() => setShowSettings(false)} />
          </div>
          <div className="flex gap-1 p-1 mx-4 mt-3 bg-zinc-100 rounded-full shrink-0">
            <button onClick={() => setSettingsTab("appearance")} className={`flex-1 py-1.5 text-[10px] rounded-full transition-colors ${settingsTab === "appearance" ? "bg-zinc-900 text-white" : "text-zinc-500"}`}>{t("darkMode")}</button>
            <button onClick={() => setSettingsTab("language")} className={`flex-1 py-1.5 text-[10px] rounded-full transition-colors ${settingsTab === "language" ? "bg-zinc-900 text-white" : "text-zinc-500"}`}>{t("language")}</button>
            <button onClick={() => setSettingsTab("password")} className={`flex-1 py-1.5 text-[10px] rounded-full transition-colors ${settingsTab === "password" ? "bg-zinc-900 text-white" : "text-zinc-500"}`}>{t("changePassword")}</button>
            <button onClick={() => setSettingsTab("blocklist")} className={`flex-1 py-1.5 text-[10px] rounded-full transition-colors ${settingsTab === "blocklist" ? "bg-zinc-900 text-white" : "text-zinc-500"}`}>{t("blockList")}</button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            {settingsTab === "appearance" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl border border-zinc-200">
                  <div className="flex items-center gap-3">
                    {darkMode ? <Moon className="size-5 text-blue-400" /> : <Sun className="size-5 text-amber-400" />}
                    <div><p className="text-[13px] font-semibold">{t("darkMode")}</p><p className="text-[11px] text-zinc-400">{darkMode ? t("on") : t("off")}</p></div>
                  </div>
                  <button onClick={() => setDarkMode(!darkMode)} className={`relative w-12 h-7 rounded-full transition-colors ${darkMode ? "bg-blue-500" : "bg-zinc-200"}`}><div className={`absolute top-1 size-5 rounded-full bg-white shadow transition-transform ${darkMode ? "translate-x-6" : "translate-x-1"}`} /></button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => setDarkMode(false)} className={`p-4 rounded-xl border transition-colors ${!darkMode ? "border-zinc-900 bg-zinc-50" : "border-zinc-200 hover:border-zinc-300"}`}><Sun className="size-6 mx-auto mb-2 text-amber-400" /><p className="text-[12px] font-semibold text-center">{t("light")}</p></button>
                  <button onClick={() => setDarkMode(true)} className={`p-4 rounded-xl border transition-colors ${darkMode ? "border-zinc-900 bg-zinc-50" : "border-zinc-200 hover:border-zinc-300"}`}><Moon className="size-6 mx-auto mb-2 text-blue-400" /><p className="text-[12px] font-semibold text-center">{t("dark")}</p></button>
                </div>
              </div>
            )}
            {settingsTab === "language" && (
              <div className="space-y-1">
                <div className="flex items-center gap-2 mb-3"><Globe className="size-4 text-zinc-400" /><p className="text-[12px] font-semibold">{t("language")}</p></div>
                {LANGUAGES.map((l) => (
                  <button key={l.code} onClick={() => setLang(l.code)} className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[12px] border transition-colors ${lang === l.code ? "border-zinc-900 bg-zinc-50" : "border-transparent hover:bg-zinc-50"}`}>
                    <div className="flex items-center gap-2.5"><Languages className="size-3.5 text-zinc-400" /><span className="font-semibold">{l.native}</span>{l.native !== l.name && <span className="text-zinc-400">({l.name})</span>}</div>
                    {lang === l.code && <span className="size-2 rounded-full bg-zinc-900" />}
                  </button>
                ))}
              </div>
            )}
            {settingsTab === "password" && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 mb-1"><Lock className="size-4 text-zinc-400" /><p className="text-[12px] font-semibold">{t("changePassword")}</p></div>
                {pwErr && <div className="p-2.5 rounded-xl bg-red-50 border border-red-100"><p className="text-[11px] text-red-600">{pwErr}</p></div>}
                <div><label className="text-[10px] text-zinc-400 mb-1 block uppercase tracking-wider">{t("currentPassword")}</label><div className="relative"><input type={showCurPw ? "text" : "password"} value={curPw} onChange={(e) => setCurPw(e.target.value)} placeholder={t("enterCurrent")} className="w-full border border-zinc-200 rounded-xl px-3.5 py-2.5 pr-14 text-[12px] outline-none focus:border-zinc-900 transition-colors placeholder:text-zinc-300" /><button onClick={() => setShowCurPw(!showCurPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] text-zinc-400 uppercase tracking-wider">{showCurPw ? t("hide") : t("show")}</button></div></div>
                <div><label className="text-[10px] text-zinc-400 mb-1 block uppercase tracking-wider">{t("newPassword")}</label><div className="relative"><input type={showNewPw ? "text" : "password"} value={newPw} onChange={(e) => setNewPw(e.target.value)} placeholder={t("atLeast6")} className="w-full border border-zinc-200 rounded-xl px-3.5 py-2.5 pr-14 text-[12px] outline-none focus:border-zinc-900 transition-colors placeholder:text-zinc-300" /><button onClick={() => setShowNewPw(!showNewPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] text-zinc-400 uppercase tracking-wider">{showNewPw ? t("hide") : t("show")}</button></div></div>
                <div><label className="text-[10px] text-zinc-400 mb-1 block uppercase tracking-wider">{t("confirmNewPassword")}</label><input type={showNewPw ? "text" : "password"} value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} placeholder={t("reenterNew")} onKeyDown={(e) => e.key === "Enter" && doChangePw()} className="w-full border border-zinc-200 rounded-xl px-3.5 py-2.5 text-[12px] outline-none focus:border-zinc-900 transition-colors placeholder:text-zinc-300" /></div>
                <button onClick={doChangePw} className="w-full py-2.5 rounded-full bg-zinc-900 text-white text-[12px] hover:bg-zinc-700 transition-colors">{t("update")}</button>
              </div>
            )}
            {settingsTab === "blocklist" && (
              <div>
                <div className="flex items-center gap-2 mb-3"><Ban className="size-4 text-zinc-400" /><p className="text-[12px] font-semibold">{t("blockList")}</p></div>
                {blockedUsers.length > 0 ? (
                  <div className="space-y-1">{blockedUsers.map((id) => {
                    const u = users.find((x) => x.id === id);
                    if (!u) return null;
                    return <div key={id} className="flex items-center justify-between p-2.5 rounded-xl border border-zinc-200">
                      <button onClick={() => { goProfile(u.id, true); setShowSettings(false); }} className="flex items-center gap-2.5">
                        <img src={u.avatar} alt="" className="size-9 rounded-full object-cover" />
                        <div className="text-left"><div className="flex items-center"><span className="text-[12px] font-semibold">{u.name}</span><RoleBadge user={u} /></div><p className="text-[10px] text-zinc-400">@{u.username}</p></div>
                      </button>
                      <button onClick={() => toggleBlock(id)} className="px-3 py-1.5 rounded-full text-[10px] font-semibold bg-zinc-100 text-zinc-600 hover:bg-zinc-200 transition-colors">{t("unblock")}</button>
                    </div>;
                  })}</div>
                ) : (
                  <div className="text-center py-8"><Ban className="size-8 text-zinc-300 mx-auto mb-2" /><p className="text-[12px] text-zinc-400">{t("noBlockedUsers")}</p></div>
                )}
              </div>
            )}
          </div>
        </div>
      </Modal>}</AnimatePresence>

      {/* Footer */}
      <footer className={`relative z-[2] border-t py-8 text-center text-[10px] uppercase tracking-[0.4em] ${hasBg ? "border-white/10 text-white/40" : "border-black/5 text-zinc-400"}`}>
        warĒ — {t("itIsEverything")} © {new Date().getFullYear()}
      </footer>
    </div>
  );
}
