import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PaymentMethod, RootStackParamList } from '../types';
import { useUser } from '../context/UserContext';
import { Screen } from '../components/Screen';
import { AppHeader } from '../components/AppHeader';
import { Card } from '../components/Card';
import { AppButton } from '../components/AppButton';
import { FlowSteps } from '../components/FlowSteps';
import { Icon } from '../components/Icon';
import { Coins, KeyValue, SectionTitle } from '../components/Bits';
import {
  AmountField,
  ErrorNote,
  Field,
  METHOD_ICONS,
  MethodPicker,
} from '../components/MoneyForm';
import { colors, currency, font, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Withdraw'>;

const QUICK = [500, 1000, 2500, 5000];
const STEPS = ['Amount', 'Review', 'Done'];

const WithdrawScreen: React.FC<Props> = ({ navigation }) => {
  const { balance, methods, withdraw, validate, profile } = useUser();
  const payoutMethods = useMemo(() => methods.filter((m) => m.withdraw), [methods]);

  const [step, setStep] = useState(0);
  const [method, setMethod] = useState<PaymentMethod | null>(payoutMethods[0] ?? null);
  const [amountText, setAmountText] = useState('1000');
  const [account, setAccount] = useState('');
  const [holder, setHolder] = useState(profile.name);
  const [error, setError] = useState<string | null>(null);

  const amount = parseInt(amountText || '0', 10);
  const fee = method ? Math.round((amount * method.feePct) / 100) : 0;
  const receives = Math.max(0, amount - fee);

  const goReview = () => {
    const msg = validate(amount, method, account, 'withdraw');
    if (msg) {
      setError(msg);
      return;
    }
    if (holder.trim().length < 3) {
      setError('Enter the account holder name');
      return;
    }
    setError(null);
    setStep(1);
  };

  const confirm = () => {
    withdraw(amount, method!, account.trim());
    setStep(2);
  };

  return (
    <Screen>
      <AppHeader
        title="Withdraw"
        subtitle={`Available ${currency(balance)}`}
        onBack={() => (step === 1 ? setStep(0) : navigation.goBack())}
      />
      <FlowSteps steps={STEPS} current={step} />

      {/* ── Step 3: submitted ── */}
      {step === 2 ? (
        <View style={styles.successWrap}>
          <View style={styles.successIcon}>
            <Icon name="atm" size={36} color={colors.primary} />
          </View>
          <Text style={styles.successTitle}>Payout request submitted</Text>
          <Text style={styles.successSub}>
            {currency(receives)} coins will reach your {method!.name} account
            {method!.eta.toLowerCase() === 'instant'
              ? ' instantly'
              : ` in ${method!.eta.toLowerCase()}`}
            .
          </Text>

          <Card style={styles.successCard}>
            <KeyValue label="Requested" value={currency(amount)} />
            <KeyValue
              label={`Fee (${method!.feePct}%)`}
              value={fee > 0 ? `−${currency(fee)}` : 'Free'}
            />
            <KeyValue
              label="You receive"
              value={currency(receives)}
              strong
              valueColor={colors.success}
            />
            <KeyValue label="Account" value={account.trim()} />
            <KeyValue
              label="Status"
              value="Pending approval"
              valueColor={colors.warning}
            />
            <KeyValue label="New balance" value={currency(balance)} />
          </Card>

          <Text style={styles.successHint}>
            The amount is on hold for now — it can't be used in the game until approved.
            Wallet shows the status live.
          </Text>

          <View style={styles.successBtns}>
            <AppButton label="Open wallet" onPress={() => navigation.replace('Wallet')} />
            <AppButton
              label="Home"
              variant="secondary"
              onPress={() => navigation.replace('Home')}
            />
          </View>
        </View>
      ) : step === 1 ? (
        /* ── Step 2: review ── */
        <View style={styles.flex}>
          <ScrollView
            contentContainerStyle={styles.scroll}
            showsVerticalScrollIndicator={false}
          >
            <SectionTitle title="Confirm the details" />
            <Card style={styles.reviewCard}>
              <View style={styles.reviewHead}>
                <View style={styles.reviewIcon}>
                  <Icon name={METHOD_ICONS[method!.kind]} size={20} color={colors.primary} />
                </View>
                <View>
                  <Text style={styles.reviewMethod}>{method!.name}</Text>
                  <Text style={styles.reviewEta}>{method!.eta}</Text>
                </View>
              </View>

              <View style={styles.reviewAmountWrap}>
                <Text style={styles.reviewAmountLabel}>YOU RECEIVE</Text>
                <Coins amount={receives} size={30} color={colors.success} />
              </View>

              <KeyValue label="Withdrawal amount" value={currency(amount)} />
              <KeyValue
                label={`Fee (${method!.feePct}%)`}
                value={fee > 0 ? `−${currency(fee)}` : 'Free'}
                valueColor={fee > 0 ? colors.warning : colors.success}
              />
              <View style={styles.divider} />
              <KeyValue label={method!.fieldLabel} value={account.trim()} />
              <KeyValue label="Account holder" value={holder.trim()} />
              <View style={styles.divider} />
              <KeyValue label="Balance now" value={currency(balance)} />
              <KeyValue
                label="Balance after"
                value={currency(balance - amount)}
                strong
              />
            </Card>

            <Card style={styles.noticeCard} accent="rgba(255, 176, 32, 0.35)">
              <View style={styles.noticeHead}>
                <Icon name="alert" size={16} color={colors.warning} />
                <Text style={styles.noticeTitle}>Before you confirm</Text>
              </View>
              <Text style={styles.noticeText}>
                • The account title must be in your own name, otherwise the request will
                fail{'\n'}
                • Once submitted, the amount moves to hold{'\n'}
                • To cancel a request, contact support
              </Text>
            </Card>
          </ScrollView>

          <View style={styles.footer}>
            <AppButton
              label={`Confirm withdrawal · ${currency(amount)}`}
              size="lg"
              onPress={confirm}
            />
            <AppButton
              label="Go back and edit"
              variant="ghost"
              size="sm"
              onPress={() => setStep(0)}
            />
          </View>
        </View>
      ) : (
        /* ── Step 1: form ── */
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <SectionTitle title="1 · How much to withdraw" />
            <AmountField
              value={amountText}
              onChange={setAmountText}
              quick={QUICK}
              onMax={() => setAmountText(String(balance))}
            />
            <Text style={styles.balanceNote}>
              Withdrawable balance {currency(balance)} · bonus coins can't be withdrawn
            </Text>

            <View style={styles.gap} />
            <SectionTitle title="2 · Payout method" />
            <MethodPicker
              methods={payoutMethods}
              selected={method}
              onSelect={(m) => {
                setMethod(m);
                setAccount('');
                setError(null);
              }}
            />

            {!!method && (
              <>
                <View style={styles.gap} />
                <SectionTitle title="3 · Where to send it" />
                <Field
                  label={method.fieldLabel}
                  value={account}
                  onChange={setAccount}
                  placeholder={method.fieldPlaceholder}
                  keyboard={method.keyboard}
                />
                <View style={styles.gapSm} />
                <Field
                  label="Account holder name"
                  value={holder}
                  onChange={setHolder}
                  placeholder="Full name"
                />

                <View style={styles.gap} />
                <Card style={styles.summary}>
                  <KeyValue label="Withdrawal" value={currency(amount)} />
                  <KeyValue
                    label={`Fee (${method.feePct}%)`}
                    value={fee > 0 ? `−${currency(fee)}` : 'Free'}
                    valueColor={fee > 0 ? colors.warning : colors.success}
                  />
                  <View style={styles.divider} />
                  <KeyValue
                    label="You receive"
                    value={currency(receives)}
                    valueColor={colors.success}
                    strong
                  />
                  <KeyValue label="Arrives in" value={method.eta} />
                  <KeyValue
                    label="Limits"
                    value={`${currency(method.min)} – ${currency(method.max)}`}
                  />
                </Card>
              </>
            )}

            {!!error && (
              <>
                <View style={styles.gapSm} />
                <ErrorNote message={error} />
              </>
            )}
          </ScrollView>

          <View style={styles.footer}>
            <AppButton label="Review request" size="lg" onPress={goReview} />
          </View>
        </KeyboardAvoidingView>
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
  },
  gap: { height: spacing.xxl },
  gapSm: { height: spacing.lg },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  balanceNote: {
    ...font.caption,
    fontSize: 10,
    color: colors.textFaint,
    marginTop: spacing.md,
  },
  summary: {
    backgroundColor: colors.surfaceAlt,
  },

  reviewCard: {
    backgroundColor: colors.surfaceAlt,
    marginBottom: spacing.lg,
  },
  reviewHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  reviewIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.primaryDim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewMethod: {
    ...font.h3,
    color: colors.text,
  },
  reviewEta: {
    ...font.caption,
    color: colors.textFaint,
  },
  reviewAmountWrap: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    marginBottom: spacing.md,
    backgroundColor: colors.surfaceMuted,
    borderRadius: 12,
    gap: 4,
  },
  reviewAmountLabel: {
    ...font.caption,
    fontSize: 9,
    letterSpacing: 1.2,
    color: colors.textFaint,
  },

  noticeCard: {
    backgroundColor: 'rgba(255, 176, 32, 0.08)',
    gap: spacing.sm,
  },
  noticeHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  noticeTitle: {
    ...font.body,
    fontWeight: '700',
    color: colors.warning,
  },
  noticeText: {
    ...font.caption,
    color: colors.textMuted,
    lineHeight: 18,
  },

  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.bg,
    gap: spacing.sm,
  },

  successWrap: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successIcon: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: colors.primaryDim,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    ...font.h2,
    color: colors.text,
    marginTop: spacing.xl,
    textAlign: 'center',
  },
  successSub: {
    ...font.body,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: spacing.sm,
  },
  successCard: {
    alignSelf: 'stretch',
    marginTop: spacing.xl,
    backgroundColor: colors.surfaceAlt,
  },
  successHint: {
    ...font.caption,
    fontSize: 10,
    color: colors.textFaint,
    marginTop: spacing.md,
    textAlign: 'center',
    lineHeight: 15,
  },
  successBtns: {
    alignSelf: 'stretch',
    gap: spacing.md,
    marginTop: spacing.xl,
  },
});

export default WithdrawScreen;
