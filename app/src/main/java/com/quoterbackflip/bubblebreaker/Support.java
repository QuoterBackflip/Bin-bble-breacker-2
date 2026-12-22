package com.quoterbackflip.bubblebreaker;

import android.app.Activity;

import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.ConsumeParams;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Freiwillige Unterstützung über Google Play. Die drei Artikel werden in der Play Console angelegt, der Preis kommt von dort.
 * Gibt es sie nicht (oder keinen Play Store), zeigt die Oberfläche nichts an.
 */
class Support {
    interface Page { void call(String script); }

    private static final String[] IDS = {"support_small", "support_medium", "support_large"};

    private final Activity activity;
    private final Page page;
    private final BillingClient play;
    private final Map<String, ProductDetails> items = new LinkedHashMap<>();
    private boolean connecting;

    Support(Activity activity, Page page) {
        this.activity = activity;
        this.page = page;
        play = BillingClient.newBuilder(activity)
            .setListener((result, purchases) -> {
                int code = result.getResponseCode();
                if (code == BillingClient.BillingResponseCode.OK && purchases != null) settle(purchases, true);
                else if (code == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) settleOpen();
                else if (code != BillingClient.BillingResponseCode.USER_CANCELED) tell("BB.tip('fail')");
            })
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .enableAutoServiceReconnection()
            .build();
    }

    /** Beim Start und bei jeder Rückkehr in die App: offene Käufe abschließen, beim ersten Mal auch die Preise holen. */
    void refresh() {
        if (play.isReady()) { settleOpen(); if (items.isEmpty()) load(); return; }
        if (connecting) return;
        connecting = true;
        play.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(BillingResult result) {
                activity.runOnUiThread(() -> {
                    connecting = false;
                    if (ok(result)) { settleOpen(); load(); }
                });
            }

            @Override
            public void onBillingServiceDisconnected() { activity.runOnUiThread(() -> connecting = false); }
        });
    }

    private void load() {
        List<QueryProductDetailsParams.Product> ask = new ArrayList<>();
        for (String id : IDS) ask.add(QueryProductDetailsParams.Product.newBuilder().setProductId(id).setProductType(BillingClient.ProductType.INAPP).build());
        play.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(ask).build(), (result, found) -> {
            if (!ok(result)) return;
            List<ProductDetails> list = found.getProductDetailsList();
            activity.runOnUiThread(() -> { items.clear(); for (ProductDetails d : list) items.put(d.getProductId(), d); show(); });
        });
    }

    /** Übergibt die Preise an die Oberfläche, auch nach einem Neuladen der Seite. */
    void show() {
        JSONArray out = new JSONArray();
        for (String id : IDS) {
            ProductDetails d = items.get(id);
            ProductDetails.OneTimePurchaseOfferDetails offer = d == null ? null : d.getOneTimePurchaseOfferDetails();
            if (offer == null) continue;
            try { out.put(new JSONObject().put("id", id).put("price", offer.getFormattedPrice())); } catch (JSONException ignored) { }
        }
        if (out.length() > 0) tell("BB.tips(" + out + ")");
    }

    void buy(String id) {
        ProductDetails d = items.get(id);
        ProductDetails.OneTimePurchaseOfferDetails offer = d == null ? null : d.getOneTimePurchaseOfferDetails();
        if (offer == null) return;
        BillingFlowParams.ProductDetailsParams.Builder item = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(d);
        if (offer.getOfferToken() != null) item.setOfferToken(offer.getOfferToken());
        BillingResult r = play.launchBillingFlow(activity, BillingFlowParams.newBuilder().setProductDetailsParamsList(Collections.singletonList(item.build())).build());
        if (r.getResponseCode() == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) settleOpen();
        else if (!ok(r)) tell("BB.tip('fail')");
    }

    private void settleOpen() {
        play.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(), (result, purchases) -> { if (ok(result)) settle(purchases, false); });
    }

    /** Ohne Abschluss würde Google das Geld nach drei Tagen zurückgeben. Abgeschlossene Artikel lassen sich erneut kaufen. */
    private void settle(List<Purchase> purchases, boolean fresh) {
        for (Purchase p : purchases) {
            if (p.getPurchaseState() == Purchase.PurchaseState.PENDING) { if (fresh) tell("BB.tip('wait')"); continue; }
            if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED) continue;
            play.consumeAsync(ConsumeParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(), (result, token) -> { if (ok(result)) tell("BB.tip('thanks')"); });
        }
    }

    private void tell(String script) { activity.runOnUiThread(() -> page.call(script)); }

    private static boolean ok(BillingResult r) { return r.getResponseCode() == BillingClient.BillingResponseCode.OK; }

    void close() { play.endConnection(); }
}
